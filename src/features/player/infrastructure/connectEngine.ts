import { NoDeviceError, type EngineSnapshot, type PlaybackEngine, type PlaybackTarget } from '../models/playback'
import type { SpotifyDevice } from '../models/spotify'
import { spotifyApi, SpotifyError } from './spotifyApi'

/** Tipos de dispositivo de Spotify que corresponden a "este teléfono o tableta". */
const HANDHELD = new Set(['smartphone', 'tablet'])
/** Tipo de la app de escritorio de Spotify (escritorio sin DRM, 2026-12-15). */
const COMPUTER = new Set(['computer'])

/** Tipo de dispositivo que se busca: el teléfono o la tableta, o la computadora. */
export type ConnectDeviceKind = 'handheld' | 'computer'

/**
 * Al volver de abrir Spotify, la app tarda un momento en aparecer en la lista de dispositivos: se
 * vuelve a preguntar antes de decir que está dormida.
 */
const DEVICE_RETRY_MS = [600, 900]
const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

/**
 * El dispositivo en el que suena la música: el activo del tipo buscado o, si no hay, el primero de
 * ese tipo. La Web API no dice cuál es "este" dispositivo; si hay varios, el activo es el que el
 * usuario tiene en la mano. Antes solo se buscaban teléfonos y tabletas, y en escritorio sin DRM la
 * app de Spotify de la computadora nunca se encontraba ("Spotify está dormido" sonando, 2026-12-15).
 */
function pickDevice(devices: SpotifyDevice[], kind: ConnectDeviceKind): SpotifyDevice | null {
  const types = kind === 'handheld' ? HANDHELD : COMPUTER
  const matching = devices.filter((device) => device.id && types.has(device.type.toLowerCase()))
  return matching.find((device) => device.is_active) ?? matching[0] ?? null
}

const toTarget = (device: SpotifyDevice): PlaybackTarget => ({
  deviceId: device.id ?? '',
  deviceName: device.name,
  supportsVolume: device.supports_volume,
})

/**
 * Motor de Spotify Connect (teléfonos y tabletas, decisión del propietario, 2026-11-19; también
 * escritorio sin DRM): la música suena en la app de Spotify del dispositivo y Junkbox la controla
 * con la Web API (scopes user-read-playback-state y user-modify-playback-state, que ya pide la
 * vinculación). No hay eventos: el estado se lee con GET /v1/me/player (cada 1 s mientras suena,
 * cada 5 s en pausa), así que también se reflejan los cambios hechos desde la app de Spotify.
 */
export function createConnectEngine(getToken: () => Promise<string>, kind: ConnectDeviceKind): PlaybackEngine {
  let target: PlaybackTarget | null = null
  /** Dispositivo elegido por el usuario en "Reproducir en…": se usa en lugar de buscar. */
  let pinned: PlaybackTarget | null = null

  async function prepare(): Promise<PlaybackTarget> {
    if (pinned) {
      target = pinned
      return pinned
    }
    for (let attempt = 0; ; attempt++) {
      const devices = await spotifyApi.devices(await getToken())
      const device = pickDevice(devices, kind)
      if (device) {
        target = toTarget(device)
        return target
      }
      if (attempt >= DEVICE_RETRY_MS.length) {
        // Otro dispositivo de la cuenta con Spotify activo: el aviso ofrece reproducir ahí.
        const other = devices.find((candidate) => candidate.id && candidate.is_active)
        throw new NoDeviceError(other ? toTarget(other) : null)
      }
      await sleep(DEVICE_RETRY_MS[attempt])
    }
  }

  /**
   * Orden al dispositivo elegido. Si Spotify ya no lo encuentra (404: la app se reinició y cambió de
   * id), se busca otra vez y se repite una vez; si sigue sin estar, avisa que está dormida.
   */
  async function send(action: (token: string, deviceId: string) => Promise<void>): Promise<void> {
    for (let attempt = 0; ; attempt++) {
      const current = target ?? (await prepare())
      try {
        await action(await getToken(), current.deviceId)
        return
      } catch (error) {
        if (!(error instanceof SpotifyError && error.status === 404)) throw error
        target = null
        pinned = null
        if (attempt >= 1) throw new NoDeviceError()
      }
    }
  }

  return {
    mode: 'connect',
    unlockAudio: () => undefined,
    prepare,
    async play(spotifyId, positionMs = 0) {
      // Se vuelve a elegir el dispositivo en cada canción: la app pudo cerrarse o cambiar. El que se
      // eligió en "Reproducir en…" vale solo para esta canción; las siguientes buscan otra vez aquí.
      await prepare()
      pinned = null
      await send((token, deviceId) => spotifyApi.play(token, deviceId, spotifyId, positionMs))
    },
    pause: () => send((token, deviceId) => spotifyApi.pause(token, deviceId)),
    resume: () => send((token, deviceId) => spotifyApi.resume(token, deviceId)),
    seek: (positionMs) => send((token, deviceId) => spotifyApi.seek(token, deviceId, positionMs)),
    async setVolume(volume) {
      if (target && !target.supportsVolume) return
      await send((token, deviceId) => spotifyApi.volume(token, deviceId, volume))
    },
    async readState(): Promise<EngineSnapshot | null> {
      const playback = await spotifyApi.currentPlayback(await getToken()).catch(() => undefined)
      if (playback === undefined) return null
      const item = playback?.item ?? null
      return {
        // Sin reproducción (204) o en otro dispositivo: la música ya no está en este teléfono.
        active: playback !== null && target !== null && playback.device.id === target.deviceId,
        paused: !playback?.is_playing,
        positionMs: playback?.progress_ms ?? 0,
        durationMs: item?.duration_ms ?? 0,
        track: item
          ? {
              spotifyId: item.id,
              title: item.name,
              artist: item.artists.map((artist) => artist.name).join(', '),
              imageUrl: item.album.images[0]?.url ?? null,
            }
          : null,
      }
    },
    useDevice(device) {
      pinned = device
      target = device
    },
    pollInterval: (paused) => (paused ? 5000 : 1000),
    dispose() {
      target = null
      pinned = null
    },
  }
}

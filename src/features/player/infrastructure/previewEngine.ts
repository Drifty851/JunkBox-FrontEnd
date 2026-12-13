import { apiUrl } from '../../../shared/api/httpClient'
import type { EngineSnapshot, PlaybackEngine, PlaybackTarget } from '../models/playback'

/** La canción no tiene vista previa (404 del backend: sin ISRC o Deezer no la tiene). */
export class PreviewUnavailableError extends Error {
  constructor() {
    super('Esta canción no tiene vista previa.')
    this.name = 'PreviewUnavailableError'
  }
}

/** Deezer no responde o se pasó el límite por IP (503 o 429 del backend). */
export class PreviewBusyError extends Error {
  constructor() {
    super('La vista previa no responde. Inténtalo en unos segundos.')
    this.name = 'PreviewBusyError'
  }
}

/**
 * Enlace estable de la vista previa (PLAY-01): `GET /music/tracks/{id}/preview`, sin token, con el
 * ID de Spotify. Redirige (302) al MP3 de Deezer, que caduca: nunca se guarda el destino.
 */
export const previewPath = (spotifyId: string): string => apiUrl(`/music/tracks/${encodeURIComponent(spotifyId)}/preview`)

const TARGET: PlaybackTarget = { deviceId: 'preview', deviceName: 'Vista previa', supportsVolume: true }

/** Distingue "no hay vista previa" de "Deezer no responde" tras un error del `<audio>`. */
async function previewError(url: string): Promise<Error> {
  try {
    const response = await fetch(url, { method: 'HEAD', redirect: 'manual' })
    if (response.status === 503 || response.status === 429) return new PreviewBusyError()
  } catch {
    // Sin red: se trata como no disponible.
  }
  return new PreviewUnavailableError()
}

/**
 * Motor de la vista previa de 30 s (PLAY-01, 2026-12-12): suena en un `<audio>` de la pestaña, sin
 * Spotify. Se usa cuando la cuenta no está vinculada, no es Premium o no tiene acceso a las apps de
 * Spotify. `play` llama a `audio.play()` antes de cualquier espera para no perder el gesto del
 * usuario (Safari e iOS bloquean el audio fuera de él).
 */
export function createPreviewEngine(onState: (snapshot: EngineSnapshot) => void): PlaybackEngine {
  const audio = new Audio()
  audio.preload = 'auto'

  const snapshot = (): EngineSnapshot => ({
    active: true,
    paused: audio.paused,
    positionMs: Math.round(audio.currentTime * 1000),
    durationMs: Number.isFinite(audio.duration) ? Math.round(audio.duration * 1000) : 0,
    track: null,
  })
  const notify = () => onState(snapshot())
  for (const event of ['play', 'pause', 'ended', 'loadedmetadata']) audio.addEventListener(event, notify)

  return {
    mode: 'preview',
    unlockAudio: () => undefined,
    prepare: async () => TARGET,
    async play(spotifyId, positionMs = 0) {
      const url = previewPath(spotifyId)
      audio.src = url
      audio.currentTime = positionMs / 1000
      try {
        await audio.play()
      } catch (error) {
        // Bloqueado por el navegador (fuera del gesto): queda en pausa y el usuario toca reproducir.
        if (error instanceof DOMException && error.name === 'NotAllowedError') {
          notify()
          return
        }
        throw await previewError(url)
      }
    },
    pause: async () => audio.pause(),
    resume: async () => {
      await audio.play()
    },
    seek: async (positionMs) => {
      audio.currentTime = positionMs / 1000
      notify()
    },
    setVolume: async (volume) => {
      audio.volume = Math.min(1, Math.max(0, volume / 100))
    },
    readState: async () => (audio.src ? snapshot() : null),
    pollInterval: (paused) => (paused ? null : 500),
    dispose() {
      for (const event of ['play', 'pause', 'ended', 'loadedmetadata']) audio.removeEventListener(event, notify)
      audio.pause()
      audio.removeAttribute('src')
      audio.load()
    },
  }
}

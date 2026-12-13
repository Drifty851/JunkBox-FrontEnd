import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { useAuth } from '../../auth/controllers/authContext'
import { authService } from '../../auth/services/authService'
import { catalogService } from '../../music/services/catalogService'
import { createConnectEngine } from '../infrastructure/connectEngine'
import { createPreviewEngine, PreviewBusyError, PreviewUnavailableError } from '../infrastructure/previewEngine'
import { createSdkEngine } from '../infrastructure/sdkEngine'
import { spotifyApi, SpotifyError } from '../infrastructure/spotifyApi'
import { EngineUnsupportedError, NoDeviceError, type EngineSnapshot, type PlaybackEngine, type PlaybackMode, type PlaybackTarget } from '../models/playback'
import { INITIAL_PLAYER_STATE, type PlayerNotice, type PlayerState } from '../models/player'
import { SPOTIFY_NO_ACCESS_MESSAGE } from '../models/spotify'
import { detectPlaybackMode } from '../services/playbackMode'
import { spotifyAuthService } from '../services/spotifyAuthService'
import { PlayerContext, type PlayerContextValue } from './playerContext'

const NOTICES: Record<PlayerNotice['kind'], string> = {
  unlinked:
    'Vincula tu cuenta de Spotify Premium en Configuración para reproducir. Si te dice que no tienes acceso, pide al equipo de Junkbox que agregue tu correo de Spotify a las dos API.',
  'no-access': SPOTIFY_NO_ACCESS_MESSAGE,
  'not-premium': 'Para reproducir en Junkbox necesitas Spotify Premium.',
  'no-device': new NoDeviceError().message,
  'no-drm':
    'Para escuchar aquí activa el contenido protegido (DRM) del navegador, o abre la app de Spotify en este equipo y vuelve a reproducir.',
  session: 'Se perdió la conexión con Spotify. Toca reproducir de nuevo.',
  'no-preview': 'Esta canción no tiene vista previa. Vincula tu cuenta de Spotify Premium en Configuración para escucharla completa.',
  'preview-busy': new PreviewBusyError().message,
  error: 'Spotify no pudo reproducir la canción. Inténtalo de nuevo.',
}

const notice = (kind: PlayerNotice['kind'], message = NOTICES[kind]): PlayerNotice => ({ kind, message })
const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))
/** Connect: la app de Spotify tarda un momento en empezar; después se lee el estado. */
const CONNECT_SETTLE_MS = 700
/**
 * Connect: tras una orden (pausa, "Adelante", barra…), las lecturas que salieron antes o en este
 * margen pueden traer el estado anterior y deshacer lo que ya muestra el MiniPlayer: se descartan.
 */
const COMMAND_GRACE_MS = 900

/** Modo desarrollo de Spotify: 403 "User not registered in the Developer Dashboard". */
const isNotRegistered = (error: unknown): boolean =>
  error instanceof SpotifyError && error.status === 403 && /not registered|developer dashboard/i.test(error.message)

/**
 * Spotify rechazó el token o el SDK perdió la sesión (por ejemplo, al cerrar la app de escritorio).
 * No es "sin vincular": eso solo lo dice el backend (`notLinked`).
 */
const isSessionError = (error: unknown): boolean => error instanceof SpotifyError && error.status === 401 && !error.notLinked

/** Por qué suena la vista previa en lugar de la canción completa (PLAY-01). */
type PreviewReason = 'unlinked' | 'not-premium' | 'no-access'
const PREVIEW_MESSAGES: Record<PreviewReason, string> = {
  unlinked: 'Vista previa de 30 s. Requieres vincular tu cuenta para escuchar la canción completa.',
  'not-premium': 'Vista previa de 30 s. Para escuchar la canción completa necesitas Spotify Premium.',
  'no-access': 'Vista previa de 30 s. Tu cuenta de Spotify aún no tiene acceso: pide al equipo de Junkbox que agregue tu correo de Spotify a las dos API.',
}

/** Error de Spotify que se resuelve con la vista previa, o null si es otro tipo de fallo. */
function previewReasonFor(error: unknown): PreviewReason | null {
  if (error instanceof SpotifyError && error.notLinked) return 'unlinked'
  if (error instanceof SpotifyError && error.premiumRequired) return 'not-premium'
  if (isNotRegistered(error)) return 'no-access'
  return null
}

/** Aviso que corresponde a un error de Spotify o del motor. */
function noticeFor(error: unknown, spotifyId: string | null, desktopWithoutDrm: boolean): PlayerNotice {
  // Escritorio sin Widevine y sin la app de Spotify abierta: se explica cómo escuchar aquí.
  if (error instanceof PreviewUnavailableError) return notice('no-preview')
  if (error instanceof PreviewBusyError) return notice('preview-busy')
  if (error instanceof NoDeviceError && desktopWithoutDrm) return notice('no-drm')
  if (error instanceof NoDeviceError) return { ...notice('no-device'), spotifyId: spotifyId ?? undefined }
  if (error instanceof SpotifyError && error.premiumRequired) return notice('not-premium')
  if (isNotRegistered(error)) return notice('no-access')
  // El backend dice que la cuenta no está vinculada (o el usuario quitó el acceso desde Spotify).
  if (error instanceof SpotifyError && error.notLinked) return notice('unlinked')
  // Sesión de Spotify perdida y el reintento también falló.
  if (isSessionError(error)) return notice('session')
  // Los mensajes de la Web API vienen en inglés ("Restriction violated"): se usa el aviso general.
  if (error instanceof SpotifyError) return notice('error')
  return notice('error', error instanceof Error ? error.message : undefined)
}

/**
 * Reproductor global (vive en src/app/App.tsx, por encima de las rutas, para que la música siga al
 * cambiar de pantalla; se reinicia al cerrar sesión). Requiere la vinculación de Configuración
 * (§11.1) y Spotify Premium. La música suena con uno de dos motores (§11.3, 2026-11-19):
 *  - Escritorio: Web Playback SDK, en la pestaña (`sdkEngine`).
 *  - Teléfonos y tabletas: Spotify Connect, en la app de Spotify del dispositivo (`connectEngine`).
 * El MiniPlayer es el mismo en los dos casos.
 */
export function PlayerProvider({ children }: { children: ReactNode }) {
  const { user, updateUser } = useAuth()
  const userId = user?.id ?? null
  /** Cuenta de Spotify vinculada en el backend (SPOT-01). */
  const linked = user?.spotify != null
  const [state, setState] = useState<PlayerState>(INITIAL_PLAYER_STATE)

  const engineRef = useRef<PlaybackEngine | null>(null)
  const modeRef = useRef<PlaybackMode | null>(null)
  /** Escritorio sin Widevine (Safari, Firefox o Brave con el DRM apagado): usa Connect. */
  const noDrmRef = useRef(false)
  const volumeRef = useRef(INITIAL_PLAYER_STATE.volume)
  const lastPositionRef = useRef(0)
  /** Última canción pedida (para "Abrir en Spotify" si la app está dormida). */
  const requestedRef = useRef<string | null>(null)
  /** Momento de la última orden del usuario (pausa, barra, atrás, adelante, volumen). */
  const lastCommandRef = useRef(0)
  /**
   * La música suena en el dispositivo de este motor (esta pestaña o, con Connect, este teléfono).
   * Si otro dispositivo la tomó (o se pulsó "Cancelar"), los controles no sirven: reproducir
   * vuelve a preguntar.
   */
  const activeRef = useRef(false)

  const update = useCallback((patch: Partial<PlayerState>) => setState((current) => ({ ...current, ...patch })), [])

  const applySnapshot = useCallback((snapshot: EngineSnapshot) => {
    if (!snapshot.active) {
      // Otra pestaña, otro dispositivo o la app de Spotify tomó la música: el MiniPlayer sigue a la
      // vista con la canción en pausa (decisión del propietario, 2026-11-15).
      activeRef.current = false
      setState((current) => (current.track ? { ...current, paused: true, loading: false } : current))
      return
    }
    activeRef.current = true
    const { paused, positionMs, durationMs } = snapshot
    // Con una sola canción, al terminar Spotify pausa y vuelve la posición a 0 (SDK) o la deja al
    // final (Connect).
    const ended =
      paused && durationMs > 0 && ((positionMs === 0 && lastPositionRef.current > durationMs - 2500) || positionMs >= durationMs - 1500)
    lastPositionRef.current = positionMs
    setState((current) => {
      // Terminada (sola o con "Adelante") y en pausa: la barra se queda llena.
      const stillEnded = ended || (current.ended && paused)
      return {
        ...current,
        loading: false,
        paused,
        ended: stillEnded,
        positionMs: stillEnded ? durationMs : positionMs,
        durationMs,
        track: snapshot.track ? { ...snapshot.track, spotifyId: snapshot.track.spotifyId || current.track?.spotifyId || '' } : current.track,
      }
    })
  }, [])

  const showError = useCallback(
    (error: unknown) => {
      update({ loading: false, notice: noticeFor(error, requestedRef.current, noDrmRef.current) })
      // "Sin vincular" según el backend: se refresca el perfil para que `user.spotify` quede al día.
      if (error instanceof SpotifyError && error.notLinked) {
        void authService
          .getCurrentUser()
          .then(updateUser)
          .catch(() => undefined)
      }
    },
    [update, updateUser],
  )

  /**
   * Suelta el motor y el token de Spotify: el siguiente "reproducir" crea otro con un token nuevo.
   * Se usa cuando Spotify corta la sesión (cerrar la app de escritorio, token caducado o revocado).
   */
  const resetEngine = useCallback(() => {
    spotifyAuthService.invalidate()
    engineRef.current?.dispose()
    engineRef.current = null
    activeRef.current = false
  }, [])

  /** Motor de este dispositivo (se crea una vez por sesión). */
  const getEngine = useCallback(
    (forUser: string): PlaybackEngine => {
      if (engineRef.current && engineRef.current.mode !== 'preview') return engineRef.current
      // Venía de la vista previa (por ejemplo, se acaba de vincular la cuenta): se suelta.
      engineRef.current?.dispose()
      engineRef.current = null
      const mode = modeRef.current ?? 'connect'
      const getToken = () => spotifyAuthService.getAccessToken(forUser)
      engineRef.current =
        mode === 'sdk'
          ? createSdkEngine(getToken, volumeRef.current, {
              onState: applySnapshot,
              onError: (kind) => update({ loading: false, notice: notice(kind) }),
              onSessionLost: (error) => {
                if (error instanceof SpotifyError && error.notLinked) {
                  showError(error)
                  return
                }
                // Spotify cortó la sesión (por ejemplo, se cerró la app de escritorio): el MiniPlayer
                // queda en pausa y el siguiente "reproducir" empieza con un motor y un token nuevos.
                resetEngine()
                setState((current) => ({ ...current, paused: true, loading: false }))
              },
            })
          : createConnectEngine(getToken)
      return engineRef.current
    },
    [applySnapshot, update, showError, resetEngine],
  )

  /** Prepara el dispositivo; si el navegador no admite el SDK, pasa a Connect. */
  const prepareEngine = useCallback(
    async (forUser: string): Promise<{ engine: PlaybackEngine; target: PlaybackTarget }> => {
      if (!modeRef.current) {
        const choice = await detectPlaybackMode()
        modeRef.current = choice.mode
        noDrmRef.current = choice.desktopWithoutDrm
      }
      let engine = getEngine(forUser)
      try {
        return { engine, target: await engine.prepare() }
      } catch (error) {
        if (!(error instanceof EngineUnsupportedError)) throw error
        engine.dispose()
        engineRef.current = null
        modeRef.current = 'connect'
        // El SDK no arrancó en un equipo de escritorio: mismo aviso que sin Widevine.
        noDrmRef.current = true
        engine = getEngine(forUser)
        return { engine, target: await engine.prepare() }
      }
    },
    [getEngine],
  )

  /**
   * Ejecuta una orden del motor; si falla (por ejemplo, la app de Spotify se durmió), avisa. Un 403
   * que no es "falta Premium" ("Restriction violated": la orden no aplica en ese momento) no se
   * muestra: se vuelve a leer el estado para que el MiniPlayer refleje lo que de verdad pasa.
   */
  const run = useCallback(
    (action: (engine: PlaybackEngine) => Promise<void>) => {
      const engine = engineRef.current
      if (!engine) return
      lastCommandRef.current = Date.now()
      action(engine).catch((error: unknown) => {
        if (error instanceof SpotifyError && error.status === 403 && !error.premiumRequired && !isNotRegistered(error)) {
          void engine.readState().then((snapshot) => snapshot && applySnapshot(snapshot))
          return
        }
        // Sesión perdida al pausar, reanudar o mover la barra: motor nuevo; el siguiente toque
        // en reproducir vuelve a pedir la canción.
        if (isSessionError(error)) {
          resetEngine()
          setState((current) => ({ ...current, paused: true, loading: false }))
          return
        }
        showError(error)
      })
    },
    [showError, applySnapshot, resetEngine],
  )

  /**
   * Vista previa de 30 s (PLAY-01, 2026-12-12) cuando no hay Spotify: sin vincular, sin Premium o sin
   * acceso a las apps en modo desarrollo. Suena en un `<audio>` de la pestaña; los datos de la canción
   * salen del catálogo. Si no hay vista previa, avisa.
   */
  const startPreview = useCallback(
    (spotifyId: string, reason: PreviewReason) => {
      if (engineRef.current?.mode !== 'preview') {
        engineRef.current?.dispose()
        engineRef.current = createPreviewEngine(applySnapshot)
      }
      const engine = engineRef.current
      void engine.setVolume(volumeRef.current)
      requestedRef.current = spotifyId
      lastPositionRef.current = 0
      update({
        visible: true,
        loading: true,
        notice: null,
        pendingSwitch: null,
        ended: false,
        positionMs: 0,
        mode: 'preview',
        deviceName: null,
        supportsVolume: true,
        previewMessage: PREVIEW_MESSAGES[reason],
      })
      // Primero el audio (dentro del gesto del usuario), después los datos de la canción.
      const playing = engine.play(spotifyId)
      void catalogService
        .getTrack(spotifyId)
        .then((track) => {
          if (requestedRef.current !== spotifyId) return
          setState((current) => ({
            ...current,
            track: { spotifyId, title: track.track_name, artist: track.artist_name, imageUrl: track.album_image_url ?? track.artist_image_url },
          }))
        })
        .catch(() => undefined)
      playing
        .then(() => {
          activeRef.current = true
          update({ loading: false })
        })
        .catch((error: unknown) => {
          activeRef.current = false
          showError(error)
        })
    },
    [applySnapshot, update, showError],
  )

  const startPlayback = useCallback(
    (spotifyId: string, force: boolean) => {
      if (!userId) return
      requestedRef.current = spotifyId
      // Dentro del gesto del usuario: desbloquea el audio en navegadores estrictos.
      engineRef.current?.unlockAudio()
      update({ visible: true, loading: true, notice: null, pendingSwitch: null, ended: false, positionMs: 0 })
      if (!linked) {
        startPreview(spotifyId, 'unlinked')
        return
      }
      // El backend no sabe si la cuenta es Premium (Spotify no lo informa en Development Mode): se
      // intenta reproducir y el SDK (account_error) o Spotify (403 PREMIUM_REQUIRED) lo avisan.
      const attempt = async (retried: boolean): Promise<void> => {
        try {
          const { engine, target } = await prepareEngine(userId)
          update({ mode: engine.mode, deviceName: target.deviceName, supportsVolume: target.supportsVolume, previewMessage: null })
          if (!force) {
            // Spotify solo deja sonar un dispositivo a la vez: si ya suena en otro, se pregunta.
            const current = await spotifyApi.currentPlayback(await spotifyAuthService.getAccessToken(userId)).catch(() => null)
            if (current?.is_playing && current.device.id !== target.deviceId) {
              update({ loading: false, pendingSwitch: { spotifyId, deviceName: current.device.name } })
              return
            }
          }
          await engine.play(spotifyId)
          lastPositionRef.current = 0
          activeRef.current = true
          if (engine.mode === 'connect') {
            // Connect no avisa: se marca como sonando y se lee el estado en cuanto la app empieza.
            update({ paused: false })
            await sleep(CONNECT_SETTLE_MS)
            const snapshot = await engine.readState()
            if (snapshot) applySnapshot(snapshot)
          }
        } catch (error) {
          // Sesión de Spotify perdida: token nuevo, motor nuevo y un reintento sin avisar.
          if (!retried && isSessionError(error)) {
            resetEngine()
            await attempt(true)
            return
          }
          // Sin vincular, sin Premium o sin acceso: suena la vista previa (fuera del gesto, el
          // navegador puede pedir tocar reproducir otra vez).
          const reason = previewReasonFor(error)
          if (reason) {
            if (reason === 'unlinked') showError(error)
            startPreview(spotifyId, reason)
            return
          }
          showError(error)
        }
      }
      void attempt(false)
    },
    [userId, linked, prepareEngine, update, applySnapshot, showError, resetEngine, startPreview],
  )

  const play = useCallback((spotifyId: string) => startPlayback(spotifyId, false), [startPlayback])

  /** "Cambiar aquí": reproduce en este dispositivo aunque suene en otro. */
  const confirmSwitch = useCallback(() => {
    if (state.pendingSwitch) startPlayback(state.pendingSwitch.spotifyId, true)
  }, [state.pendingSwitch, startPlayback])

  /**
   * "Cancelar": la música sigue en el otro dispositivo y aquí el MiniPlayer queda en pausa con la
   * canción pedida (decisión del propietario, 2026-11-15). Si aquí aún no había sonado, los datos de
   * la canción se piden a Spotify (GET /v1/tracks/{id}).
   */
  const cancelSwitch = useCallback(() => {
    activeRef.current = false
    const pending = state.pendingSwitch
    setState((current) => ({ ...current, pendingSwitch: null, loading: false, paused: true, ended: false, visible: true }))
    if (!pending || !userId || state.track?.spotifyId === pending.spotifyId) return
    void (async () => {
      try {
        const token = await spotifyAuthService.getAccessToken(userId)
        const data = await spotifyApi.track(token, pending.spotifyId)
        lastPositionRef.current = 0
        setState((current) => ({
          ...current,
          positionMs: 0,
          durationMs: data.duration_ms,
          track: {
            spotifyId: data.id,
            title: data.name,
            artist: data.artists.map((artist) => artist.name).join(', '),
            imageUrl: data.album.images[0]?.url ?? null,
          },
        }))
      } catch {
        // Sin datos de la canción no hay nada que mostrar: se oculta como antes.
        setState((current) => (current.track ? current : { ...current, visible: false }))
      }
    })()
  }, [state.pendingSwitch, state.track, userId])

  const togglePlay = useCallback(() => {
    // La música está en otro dispositivo: se vuelve a pedir esta canción (pregunta antes de cambiar).
    if (!activeRef.current) {
      if (state.track) startPlayback(state.track.spotifyId, false)
      return
    }
    if (state.ended) {
      update({ ended: false, paused: false, positionMs: 0 })
      lastPositionRef.current = 0
      run(async (engine) => {
        await engine.seek(0)
        await engine.resume()
      })
      return
    }
    const resume = state.paused
    // Connect no avisa del cambio: se refleja al momento (el SDK lo confirma con su evento).
    update({ paused: !resume })
    run((engine) => (resume ? engine.resume() : engine.pause()))
  }, [state.ended, state.paused, state.track, startPlayback, update, run])

  /** "Atrás": la barra se vacía al instante y la canción vuelve a sonar desde 0. */
  const restart = useCallback(() => {
    if (!activeRef.current) {
      if (state.track) startPlayback(state.track.spotifyId, false)
      return
    }
    // Si ya sonaba, basta con volver a 0:00 ("reanudar" algo que suena da 403 en Spotify Connect).
    const wasStopped = state.paused || state.ended
    lastPositionRef.current = 0
    update({ ended: false, paused: false, positionMs: 0 })
    run(async (engine) => {
      await engine.seek(0)
      if (wasStopped) await engine.resume()
    })
  }, [state.track, state.paused, state.ended, startPlayback, update, run])

  /** Barra de tiempo: mueve la canción a `positionMs` (si había terminado, queda en pausa ahí). */
  const seek = useCallback(
    (positionMs: number) => {
      if (!activeRef.current) return
      const value = Math.max(0, Math.round(positionMs))
      lastPositionRef.current = value
      update({ ended: false, positionMs: value })
      run((engine) => engine.seek(value))
    },
    [update, run],
  )

  /** "Adelante": pausa y deja la barra llena (ended); la lectura del estado ya no la vacía. */
  const finish = useCallback(() => {
    if (!activeRef.current) return
    // En pausa no se vuelve a pausar (también daría 403 en Spotify Connect).
    if (!state.paused) run((engine) => engine.pause())
    setState((current) => ({ ...current, paused: true, ended: true, positionMs: current.durationMs }))
  }, [state.paused, run])

  const setVolume = useCallback(
    (volume: number) => {
      const value = Math.min(100, Math.max(0, Math.round(volume)))
      volumeRef.current = value
      update({ volume: value })
      run((engine) => engine.setVolume(value))
    },
    [update, run],
  )

  const close = useCallback(() => {
    if (activeRef.current) run((engine) => engine.pause())
    update({ visible: false, expanded: false, notice: null, pendingSwitch: null, loading: false })
  }, [update, run])

  const setExpanded = useCallback((expanded: boolean) => update({ expanded }), [update])

  // Connect con la app de Spotify dormida: al volver a Junkbox (tras "Abrir en Spotify"), la app ya
  // está despierta y se pide otra vez la canción, sin preguntar (2026-11-19).
  const pendingSpotifyId = state.notice?.kind === 'no-device' ? (state.notice.spotifyId ?? null) : null
  useEffect(() => {
    if (!pendingSpotifyId) return
    const onVisible = () => {
      if (document.visibilityState === 'visible') startPlayback(pendingSpotifyId, true)
    }
    document.addEventListener('visibilitychange', onVisible)
    return () => document.removeEventListener('visibilitychange', onVisible)
  }, [pendingSpotifyId, startPlayback])

  // Progreso: se lee el estado del motor (SDK: dos veces por segundo mientras suena; Connect: cada
  // 1 s sonando y cada 5 s en pausa, para ver también lo que se cambie desde la app de Spotify).
  useEffect(() => {
    if (!state.visible || state.mode === null) return
    const engine = engineRef.current
    const interval = engine?.pollInterval(state.paused) ?? null
    if (!engine || interval === null) return
    const timer = window.setInterval(() => {
      const startedAt = Date.now()
      void engine.readState().then((snapshot) => {
        if (!snapshot) return
        // Lectura anterior a una orden del usuario (o justo después): traería el estado viejo.
        if (startedAt < lastCommandRef.current + COMMAND_GRACE_MS) return
        if (engine.mode === 'sdk') {
          // El SDK avisa de las pausas con su evento: aquí solo se avanza la barra.
          lastPositionRef.current = snapshot.positionMs
          setState((current) => (current.ended ? current : { ...current, positionMs: snapshot.positionMs, durationMs: snapshot.durationMs }))
          return
        }
        applySnapshot(snapshot)
      })
    }, interval)
    return () => window.clearInterval(timer)
  }, [state.visible, state.paused, state.mode, applySnapshot])

  // Al cerrar sesión (AppLayout se desmonta) o cambiar de usuario, se suelta el motor.
  useEffect(
    () => () => {
      engineRef.current?.dispose()
      engineRef.current = null
      modeRef.current = null
      lastPositionRef.current = 0
      activeRef.current = false
      volumeRef.current = INITIAL_PLAYER_STATE.volume
      // Reinicio del estado al cerrar sesión o cambiar de usuario (fuera de un setState síncrono del efecto).
      queueMicrotask(() => setState(INITIAL_PLAYER_STATE))
    },
    [userId],
  )

  const value = useMemo<PlayerContextValue>(
    () => ({ state, play, confirmSwitch, cancelSwitch, togglePlay, restart, seek, finish, setVolume, close, setExpanded }),
    [state, play, confirmSwitch, cancelSwitch, togglePlay, restart, seek, finish, setVolume, close, setExpanded],
  )

  return <PlayerContext.Provider value={value}>{children}</PlayerContext.Provider>
}

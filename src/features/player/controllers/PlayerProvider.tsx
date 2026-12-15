import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { useAuth } from '../../auth/controllers/authContext'
import { authService } from '../../auth/services/authService'
import { catalogService } from '../../music/services/catalogService'
import { createConnectEngine } from '../infrastructure/connectEngine'
import { createPreviewEngine, PreviewBusyError, PreviewUnavailableError } from '../infrastructure/previewEngine'
import { createSdkEngine } from '../infrastructure/sdkEngine'
import { spotifyApi, SpotifyError } from '../infrastructure/spotifyApi'
import { EngineUnsupportedError, NoDeviceError, type EngineSnapshot, type PlaybackEngine, type PlaybackMode, type PlaybackTarget } from '../models/playback'
import { INITIAL_PLAYER_STATE, type PlayerNotice, type PlayerState, type SnippetRequest } from '../models/player'
import { SPOTIFY_NO_ACCESS_MESSAGE } from '../models/spotify'
import { detectPlaybackMode, markAndroidSdkUnsupported } from '../services/playbackMode'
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
/** Android (SDK a prueba): espera a que arranque el SDK y a que la canción empiece a sonar. */
const ANDROID_SDK_READY_MS = 6000
const ANDROID_SDK_PLAY_MS = 5000
/**
 * Fragmento con Spotify: margen alrededor del inicio del tramo para dar por hecho que Spotify ya
 * saltó ahí. Antes, la primera lectura podía traer la posición de la canción anterior (la misma del
 * MiniPlayer) y el fragmento se daba por terminado al instante: sonaba, pero no se iluminaba
 * (2026-12-15).
 */
const SNIPPET_ARRIVAL_MS = 2500

/** Modo desarrollo de Spotify: 403 "User not registered in the Developer Dashboard". */
const isNotRegistered = (error: unknown): boolean =>
  error instanceof SpotifyError && error.status === 403 && /not registered|developer dashboard/i.test(error.message)

/**
 * Spotify rechazó el token o el SDK perdió la sesión (por ejemplo, al cerrar la app de escritorio).
 * No es "sin vincular": eso solo lo dice el backend (`notLinked`).
 */
const isSessionError = (error: unknown): boolean => error instanceof SpotifyError && error.status === 401 && !error.notLinked

/** Por qué suena la vista previa en lugar de la canción completa (PLAY-01). */
type PreviewReason = 'unlinked' | 'not-premium' | 'no-access' | 'no-app'
const PREVIEW_MESSAGES: Record<PreviewReason, string> = {
  unlinked: 'Vista previa de 30 s. Requieres vincular tu cuenta para escuchar la canción completa.',
  'not-premium': 'Vista previa de 30 s. Para escuchar la canción completa necesitas Spotify Premium.',
  'no-access': 'Vista previa de 30 s. Tu cuenta de Spotify aún no tiene acceso: pide al equipo de Junkbox que agregue tu correo de Spotify a las dos API.',
  'no-app': 'Vista previa de 30 s. Para escuchar la canción completa abre la app de Spotify en este dispositivo.',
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
  if (error instanceof NoDeviceError) return { ...notice('no-device'), spotifyId: spotifyId ?? undefined, otherDevice: error.other ?? undefined }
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
  /** Teléfono o tableta: Connect busca la app de Spotify de ese tipo de dispositivo. */
  const handheldRef = useRef(false)
  /** SDK a prueba en Android: hasta que suene una canción, si falla se pasa a Connect. */
  const tentativeRef = useRef(false)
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
  /**
   * El motor de Spotify tiene cargado un fragmento (REV-03), no la canción del MiniPlayer: sus
   * eventos y lecturas no se pasan al MiniPlayer hasta que se vuelva a reproducir desde él.
   */
  const detachedRef = useRef(false)
  /** Donde iba la canción del MiniPlayer al pausarla por un fragmento: se reanuda ahí. */
  const resumeRef = useRef<{ spotifyId: string; positionMs: number } | null>(null)
  /** Fragmento sonando: motor, temporizadores y si es la vista previa. */
  const snippetRef = useRef<
    (SnippetRequest & { engine: PlaybackEngine; preview: boolean; timers: number[]; started: boolean }) | null
  >(null)
  /** Pedido de fragmento en curso (para descartar respuestas de uno anterior). */
  const snippetRequestRef = useRef<string | null>(null)
  /** Fragmento que espera a que el usuario abra Spotify (vuelve a pedirse al regresar). */
  const snippetPendingRef = useRef<SnippetRequest | null>(null)
  /** Spotify ya falló para los fragmentos: los siguientes van directo a la vista previa (dentro del gesto). */
  const snippetPreviewOnlyRef = useRef(false)

  /** Estado más reciente, para los callbacks estables (fragmentos). */
  const stateRef = useRef(state)
  useEffect(() => {
    stateRef.current = state
  })
  // Al vincular o desvincular, los fragmentos vuelven a intentar Spotify.
  useEffect(() => {
    snippetPreviewOnlyRef.current = false
  }, [linked])

  const update = useCallback((patch: Partial<PlayerState>) => setState((current) => ({ ...current, ...patch })), [])

  const applySnapshot = useCallback((snapshot: EngineSnapshot) => {
    if (detachedRef.current) return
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
          ? createSdkEngine(
              getToken,
              volumeRef.current,
              {
              onState: applySnapshot,
              // A prueba en Android, un fallo al sonar no se muestra: se pasa a la app de Spotify.
              onError: (kind) => {
                if (tentativeRef.current && kind === 'error') return
                update({ loading: false, notice: notice(kind) })
              },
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
              },
              tentativeRef.current ? ANDROID_SDK_READY_MS : undefined,
            )
          : createConnectEngine(getToken, handheldRef.current ? 'handheld' : 'computer')
      return engineRef.current
    },
    [applySnapshot, update, showError, resetEngine],
  )

  /**
   * El SDK no sirve en este navegador: se suelta y queda Spotify Connect. En Android (a prueba) se
   * recuerda para no volver a intentarlo.
   */
  const fallbackToConnect = useCallback((error: EngineUnsupportedError) => {
    engineRef.current?.dispose()
    engineRef.current = null
    modeRef.current = 'connect'
    if (tentativeRef.current) markAndroidSdkUnsupported()
    tentativeRef.current = false
    // El SDK no arrancó en un equipo de escritorio: mismo aviso que sin Widevine. Si fue por los
    // permisos del token (SPOT-02), el aviso es el de abrir la app de Spotify, como en el celular.
    noDrmRef.current = error.reason === 'browser' && !handheldRef.current
  }, [])

  /** Prepara el dispositivo; si el navegador no admite el SDK, pasa a Connect. */
  const prepareEngine = useCallback(
    async (forUser: string, device: PlaybackTarget | null = null): Promise<{ engine: PlaybackEngine; target: PlaybackTarget }> => {
      if (!modeRef.current) {
        const choice = await detectPlaybackMode()
        modeRef.current = choice.mode
        noDrmRef.current = choice.desktopWithoutDrm
        handheldRef.current = choice.handheld
        tentativeRef.current = choice.tentative
      }
      let engine = getEngine(forUser)
      // "Reproducir en…" (aviso de la app dormida): suena en ese dispositivo de la cuenta.
      if (device) engine.useDevice?.(device)
      try {
        return { engine, target: await engine.prepare() }
      } catch (error) {
        if (!(error instanceof EngineUnsupportedError)) throw error
        fallbackToConnect(error)
        engine = getEngine(forUser)
        if (device) engine.useDevice?.(device)
        return { engine, target: await engine.prepare() }
      }
    },
    [getEngine, fallbackToConnect],
  )

  /**
   * SDK a prueba en Android: después de pedir la canción, espera a que de verdad suene. Si no suena
   * a tiempo, lanza EngineUnsupportedError para pasar a la app de Spotify. Si suena, el SDK queda.
   */
  const confirmTentative = useCallback(async (engine: PlaybackEngine): Promise<void> => {
    if (!tentativeRef.current || engine.mode !== 'sdk') return
    const deadline = Date.now() + ANDROID_SDK_PLAY_MS
    while (Date.now() < deadline) {
      await sleep(400)
      const snapshot = await engine.readState().catch(() => null)
      if (snapshot && !snapshot.paused && snapshot.positionMs > 0) {
        tentativeRef.current = false
        return
      }
    }
    void engine.pause().catch(() => undefined)
    throw new EngineUnsupportedError('El reproductor de Spotify no suena en este navegador.')
  }, [])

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

  /** Termina el fragmento (REV-03): detiene su audio y suelta la vista previa si era ella. */
  const stopSnippet = useCallback(() => {
    snippetRequestRef.current = null
    snippetPendingRef.current = null
    const current = snippetRef.current
    snippetRef.current = null
    if (current) {
      current.timers.forEach((timer) => window.clearTimeout(timer))
      void current.engine.pause().catch(() => undefined)
      if (current.preview) current.engine.dispose()
    }
    setState((now) => (now.snippet ? { ...now, snippet: null } : now))
  }, [])

  /**
   * Antes de un fragmento se pausa la canción del MiniPlayer (decisión del propietario, 2026-12-12);
   * al volver a reproducirla desde el MiniPlayer sigue donde iba.
   */
  const pauseForSnippet = useCallback(() => {
    const engine = engineRef.current
    if (!engine) return
    void engine.pause().catch(() => undefined)
    // La vista previa del MiniPlayer tiene su propio audio: basta con pausarla.
    if (engine.mode === 'preview') return
    const track = stateRef.current.track
    if (activeRef.current && track) resumeRef.current = { spotifyId: track.spotifyId, positionMs: lastPositionRef.current }
    activeRef.current = false
    setState((now) => (now.track ? { ...now, paused: true, loading: false } : now))
  }, [])

  /** Sigue el fragmento: ilumina las barras y lo detiene al cumplir su duración. */
  const watchSnippet = useCallback(
    (entry: NonNullable<typeof snippetRef.current>) => {
      const finish = () => {
        if (snippetRef.current === entry) stopSnippet()
      }
      const since = Date.now()
      /** Spotify ya está en el tramo (la vista previa empieza en 0 y no lo necesita). */
      let arrived = entry.preview
      const tick = () => {
        void entry.engine
          .readState()
          .then((snapshot) => {
            if (snippetRef.current !== entry || !snapshot) return
            // Los primeros segundos Spotify puede seguir informando de la canción anterior. Después ya no
            // se compara: Spotify cambia el id de muchas canciones del catálogo por otra versión de la misma
            // ("track relinking") y el fragmento nunca se iluminaba (2026-12-13).
            const otherTrack = snapshot.track?.spotifyId && snapshot.track.spotifyId !== entry.spotifyId
            if (!entry.preview && otherTrack && Date.now() - since < 3000) return
            if (!arrived) {
              // Hasta que suene dentro del tramo, las lecturas pueden ser de la canción anterior: no se
              // termina ni se ilumina nada. Si Spotify no informa la posición esperada en 4 s pero
              // suena, se acepta.
              const near =
                snapshot.positionMs >= entry.startMs - SNIPPET_ARRIVAL_MS && snapshot.positionMs <= entry.startMs + SNIPPET_ARRIVAL_MS * 2
              if (snapshot.paused || (!near && Date.now() - since < 4000)) return
              arrived = true
            }
            const progress = Math.min(entry.durationMs, Math.max(0, snapshot.positionMs - (entry.preview ? 0 : entry.startMs)))
            if (progress >= entry.durationMs - 150) return finish()
            if (!snapshot.paused) entry.started = true
            // Se pausó desde fuera (la vista previa terminó o se pausó en la app de Spotify).
            else if (entry.started) return finish()
            setState((now) =>
              now.snippet?.key === entry.key
                ? { ...now, snippet: { ...now.snippet, status: snapshot.paused ? 'loading' : 'playing', progressMs: progress } }
                : now,
            )
          })
          .catch(() => undefined)
      }
      // Connect pregunta a Spotify por la red: cada segundo; el SDK y el audio son locales.
      entry.timers.push(window.setInterval(tick, entry.engine.mode === 'connect' ? 1000 : 200))
      // Por si Spotify nunca empieza: se suelta como mucho 20 s después de lo que dura.
      entry.timers.push(window.setTimeout(finish, entry.durationMs + 20000))
    },
    [stopSnippet],
  )

  /** Fragmento con la vista previa de Deezer (sin Premium): los primeros segundos de los 30 s. */
  const playSnippetPreview = useCallback(
    (request: SnippetRequest) => {
      const durationMs = Math.min(request.durationMs, 30000)
      const entry = { ...request, durationMs, engine: createPreviewEngine(() => undefined), preview: true, timers: [], started: false }
      snippetRef.current = entry
      update({ snippet: { key: request.key, status: 'loading', progressMs: 0, durationMs, preview: true } })
      void entry.engine.setVolume(volumeRef.current)
      entry.engine
        .play(request.spotifyId, 0)
        .then(() => entry.engine.readState())
        .then((snapshot) => {
          if (snippetRef.current !== entry) return
          // El navegador bloqueó el audio (fuera del gesto): se suelta y el usuario vuelve a tocar.
          if (!snapshot || snapshot.paused) return stopSnippet()
          watchSnippet(entry)
        })
        .catch((error: unknown) => {
          if (snippetRef.current !== entry) return
          snippetRef.current = null
          entry.engine.dispose()
          const message = error instanceof PreviewBusyError ? error.message : 'Esta canción no tiene vista previa para escuchar el fragmento.'
          update({ snippet: { key: request.key, status: 'error', message, progressMs: 0, durationMs, preview: true } })
        })
    },
    [update, watchSnippet, stopSnippet],
  )

  /**
   * Fragmento de una reseña (REV-03), de fondo: sin MiniPlayer, solo se iluminan sus barras. Con
   * Spotify Premium suena el tramo exacto (mismo motor que el MiniPlayer: Spotify deja sonar un solo
   * dispositivo); sin Spotify, o si Spotify falla, la vista previa de Deezer con su aviso.
   */
  const playSnippet = useCallback(
    (request: SnippetRequest, options?: { preview?: boolean }) => {
      const current = stateRef.current.snippet
      const sameKey = current?.key === request.key && current.status !== 'error' && current.status !== 'no-device'
      stopSnippet()
      if (sameKey || !userId) return
      pauseForSnippet()
      snippetRequestRef.current = request.key
      snippetPendingRef.current = null
      if (!linked || snippetPreviewOnlyRef.current || options?.preview) {
        playSnippetPreview(request)
        return
      }
      update({ snippet: { key: request.key, status: 'loading', progressMs: 0, durationMs: request.durationMs, preview: false } })
      /** Pide el tramo; en Android, si el SDK no suena, se repite con la app de Spotify. */
      const start = async (): Promise<PlaybackEngine | null> => {
        const { engine } = await prepareEngine(userId)
        if (snippetRequestRef.current !== request.key) return null
        detachedRef.current = true
        activeRef.current = false
        try {
          await engine.play(request.spotifyId, request.startMs)
          await confirmTentative(engine)
          return engine
        } catch (error) {
          if (!(error instanceof EngineUnsupportedError)) throw error
          fallbackToConnect(error)
          return start()
        }
      }
      void (async () => {
        try {
          const engine = await start()
          if (!engine || snippetRequestRef.current !== request.key) return
          const entry = { ...request, engine, preview: false, timers: [], started: false }
          snippetRef.current = entry
          watchSnippet(entry)
        } catch (error: unknown) {
          if (snippetRequestRef.current !== request.key) return
          // Premium sin la app de Spotify activa (celular): abrir Spotify en lugar de la vista previa.
          if (error instanceof NoDeviceError) {
            detachedRef.current = false
            snippetPendingRef.current = request
            update({
              snippet: {
                key: request.key,
                status: 'no-device',
                message: 'Abre Spotify para escuchar el fragmento exacto; al volver suena aquí.',
                progressMs: 0,
                durationMs: request.durationMs,
                preview: false,
              },
            })
            return
          }
          // Sin Premium o sin acceso: la vista previa, y las siguientes directo. Un fallo pasajero (red,
          // sesión, 429) solo usa la vista previa esta vez: antes se quedaba así para siempre y, con
          // Spotify ya abierto, seguía saliendo el aviso de la vista previa (2026-12-13).
          if (previewReasonFor(error)) snippetPreviewOnlyRef.current = true
          playSnippetPreview(request)
        }
      })()
    },
    [userId, linked, update, prepareEngine, confirmTentative, fallbackToConnect, stopSnippet, pauseForSnippet, playSnippetPreview, watchSnippet],
  )

  /**
   * Vista previa de 30 s (PLAY-01, 2026-12-12) cuando no hay Spotify: sin vincular, sin Premium o sin
   * acceso a las apps en modo desarrollo. Suena en un `<audio>` de la pestaña; los datos de la canción
   * salen del catálogo. Si no hay vista previa, avisa.
   */
  const startPreview = useCallback(
    (spotifyId: string, reason: PreviewReason) => {
      stopSnippet()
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
    [applySnapshot, update, showError, stopSnippet],
  )

  /**
   * `adopt`: al volver de "Abrir en Spotify" (2026-12-12), si la app ya reproduce esa canción no se
   * vuelve a pedir desde 0:00: Junkbox la toma desde donde va.
   */
  const startPlayback = useCallback(
    (spotifyId: string, force: boolean, adopt = false, device: PlaybackTarget | null = null) => {
      if (!userId) return
      stopSnippet()
      requestedRef.current = spotifyId
      detachedRef.current = false
      // Reanudar después de un fragmento: la canción vuelve a donde iba.
      const resumeAt = resumeRef.current?.spotifyId === spotifyId ? resumeRef.current.positionMs : 0
      resumeRef.current = null
      // Dentro del gesto del usuario: desbloquea el audio en navegadores estrictos.
      engineRef.current?.unlockAudio()
      update({ visible: true, loading: true, notice: null, pendingSwitch: null, ended: false, positionMs: resumeAt })
      if (!linked) {
        startPreview(spotifyId, 'unlinked')
        return
      }
      // El backend no sabe si la cuenta es Premium (Spotify no lo informa en Development Mode): se
      // intenta reproducir y el SDK (account_error) o Spotify (403 PREMIUM_REQUIRED) lo avisan.
      const attempt = async (retried: boolean): Promise<void> => {
        try {
          const { engine, target } = await prepareEngine(userId, device)
          update({ mode: engine.mode, deviceName: target.deviceName, supportsVolume: target.supportsVolume, previewMessage: null })
          if (!force) {
            // Spotify solo deja sonar un dispositivo a la vez: si ya suena en otro, se pregunta.
            const current = await spotifyApi.currentPlayback(await spotifyAuthService.getAccessToken(userId)).catch(() => null)
            if (current?.is_playing && current.device.id !== target.deviceId) {
              update({ loading: false, pendingSwitch: { spotifyId, deviceName: current.device.name } })
              return
            }
          }
          if (adopt) {
            const current = await engine.readState().catch(() => null)
            if (current?.track?.spotifyId === spotifyId) {
              activeRef.current = true
              lastPositionRef.current = current.positionMs
              applySnapshot(current)
              update({ loading: false })
              return
            }
          }
          await engine.play(spotifyId, resumeAt)
          await confirmTentative(engine)
          lastPositionRef.current = resumeAt
          activeRef.current = true
          if (engine.mode === 'connect') {
            // Connect no avisa: se marca como sonando y se lee el estado en cuanto la app empieza.
            update({ paused: false })
            await sleep(CONNECT_SETTLE_MS)
            const snapshot = await engine.readState()
            if (snapshot) applySnapshot(snapshot)
          }
        } catch (error) {
          // Android: el SDK no sonó; se repite con la app de Spotify (Connect).
          if (error instanceof EngineUnsupportedError) {
            fallbackToConnect(error)
            await attempt(retried)
            return
          }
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
    [userId, linked, prepareEngine, confirmTentative, fallbackToConnect, update, applySnapshot, showError, resetEngine, startPreview, stopSnippet],
  )

  const play = useCallback((spotifyId: string) => startPlayback(spotifyId, false), [startPlayback])

  /** "Reproducir en…": la app de este dispositivo está dormida y suena en otro de la cuenta. */
  const playOn = useCallback((spotifyId: string, device: PlaybackTarget) => startPlayback(spotifyId, true, false, device), [startPlayback])

  const playPreview = useCallback((spotifyId: string) => startPreview(spotifyId, 'no-app'), [startPreview])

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
      if (document.visibilityState === 'visible') startPlayback(pendingSpotifyId, true, true)
    }
    document.addEventListener('visibilitychange', onVisible)
    return () => document.removeEventListener('visibilitychange', onVisible)
  }, [pendingSpotifyId, startPlayback])

  // Lo mismo con un fragmento: al volver de Spotify se pide otra vez el tramo exacto.
  const snippetWaiting = state.snippet?.status === 'no-device'
  useEffect(() => {
    if (!snippetWaiting) return
    const onVisible = () => {
      const pending = snippetPendingRef.current
      if (document.visibilityState === 'visible' && pending) playSnippet(pending)
    }
    document.addEventListener('visibilitychange', onVisible)
    return () => document.removeEventListener('visibilitychange', onVisible)
  }, [snippetWaiting, playSnippet])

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
        if (!snapshot || detachedRef.current) return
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
      snippetRef.current?.timers.forEach((timer) => window.clearTimeout(timer))
      if (snippetRef.current?.preview) snippetRef.current.engine.dispose()
      snippetRef.current = null
      detachedRef.current = false
      resumeRef.current = null
      engineRef.current?.dispose()
      engineRef.current = null
      modeRef.current = null
      tentativeRef.current = false
      lastPositionRef.current = 0
      activeRef.current = false
      volumeRef.current = INITIAL_PLAYER_STATE.volume
      // Reinicio del estado al cerrar sesión o cambiar de usuario (fuera de un setState síncrono del efecto).
      queueMicrotask(() => setState(INITIAL_PLAYER_STATE))
    },
    [userId],
  )

  const value = useMemo<PlayerContextValue>(
    () => ({ state, play, playOn, playPreview, playSnippet, stopSnippet, confirmSwitch, cancelSwitch, togglePlay, restart, seek, finish, setVolume, close, setExpanded }),
    [state, play, playOn, playPreview, playSnippet, stopSnippet, confirmSwitch, cancelSwitch, togglePlay, restart, seek, finish, setVolume, close, setExpanded],
  )

  return <PlayerContext.Provider value={value}>{children}</PlayerContext.Provider>
}

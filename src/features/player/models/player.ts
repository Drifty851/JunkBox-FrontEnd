import type { PlaybackMode, PlaybackTarget } from './playback'

/**
 * Modelo del reproductor (MiniPlayer de Figma; suena con el Web Playback SDK en escritorio o con
 * Spotify Connect en teléfonos y tablets, ver `playback.ts`).
 * Reglas del propietario (2026-11-13):
 *  - Una sola canción: la que elige el usuario.
 *  - "Atrás" reinicia la canción; "Adelante" la termina (queda al final, en pausa).
 *  - Volumen de 0 a 100 que empieza siempre en 50.
 *  - La X detiene y oculta el reproductor.
 */

export const INITIAL_VOLUME = 50

/** Canción que suena (datos del SDK de Spotify). */
export interface NowPlaying {
  spotifyId: string
  title: string
  artist: string
  imageUrl: string | null
}

/**
 * Aviso en lugar de la canción: sin vincular, sin Premium, sin la app de Spotify abierta en el
 * teléfono (Connect) o error de Spotify.
 */
export interface PlayerNotice {
  /** `no-access`: la cuenta de Spotify no está en la lista de usuarios de las apps (modo desarrollo). */
  /**
   * `session`: Spotify cortó la sesión y el reintento también falló. `no-drm`: escritorio sin Widevine
   * y sin la app de Spotify abierta.
   */
  kind: 'unlinked' | 'not-premium' | 'no-access' | 'no-device' | 'no-drm' | 'session' | 'no-preview' | 'preview-busy' | 'error'
  message: string
  /** `no-device`: canción pedida, para abrirla en la app de Spotify y reintentarla al volver. */
  spotifyId?: string
  /** `no-device`: otro dispositivo de la cuenta con Spotify activo, para reproducir ahí. */
  otherDevice?: PlaybackTarget
}

/**
 * Spotify solo deja sonar un dispositivo a la vez por cuenta. Si ya suena en otro, antes de
 * reproducir se pregunta si se quiere cambiar a esta pestaña (decisión del propietario, 2026-11-15).
 */
export interface PendingSwitch {
  spotifyId: string
  /** Nombre del dispositivo que suena ("Junkbox" si es otra pestaña). */
  deviceName: string
}

/**
 * Fragmento de una reseña sonando de fondo (REV-03, decisión del propietario, 2026-12-12): no se
 * muestra el MiniPlayer, solo se iluminan las barras del fragmento.
 */
export interface SnippetPlayback {
  /** Quién lo pidió (la reseña o el selector de Escribir Reseña). */
  key: string
  /**
   * `error`: no sonó (sin vista previa o Deezer ocupado); `message` dice por qué.
   * `no-device`: Spotify Premium sin la app activa (en el celular): se ofrece abrir Spotify; al volver
   * se reintenta el tramo exacto (2026-12-13).
   */
  status: 'loading' | 'playing' | 'error' | 'no-device'
  message?: string
  /** Desde el inicio del fragmento. */
  progressMs: number
  durationMs: number
  /** Suena la vista previa de Deezer, no el tramo exacto (sin Spotify Premium). */
  preview: boolean
}

/** Pedido de un fragmento. */
export interface SnippetRequest {
  key: string
  spotifyId: string
  startMs: number
  durationMs: number
}

export interface PlayerState {
  /** El MiniPlayer está a la vista (se oculta con la X). */
  visible: boolean
  /** Preparando el reproductor o pidiendo la canción a Spotify. */
  loading: boolean
  track: NowPlaying | null
  paused: boolean
  /** La canción llegó al final (o se pulsó "Adelante"). */
  ended: boolean
  positionMs: number
  durationMs: number
  /** 0–100. */
  volume: number
  /** Vista ampliada (flecha del MiniPlayer). */
  expanded: boolean
  notice: PlayerNotice | null
  pendingSwitch: PendingSwitch | null
  /** Motor en uso; null hasta la primera reproducción. */
  mode: PlaybackMode | null
  /** Dispositivo donde suena (Connect: el teléfono o la tablet). */
  deviceName: string | null
  /** Se puede cambiar el volumen (iOS no lo permite con Connect). */
  supportsVolume: boolean
  /** Vista previa de 30 s (PLAY-01): por qué no suena completa (sin vincular, sin Premium, sin acceso). */
  previewMessage: string | null
  snippet: SnippetPlayback | null
}

export const INITIAL_PLAYER_STATE: PlayerState = {
  visible: false,
  loading: false,
  track: null,
  paused: true,
  ended: false,
  positionMs: 0,
  durationMs: 0,
  volume: INITIAL_VOLUME,
  expanded: false,
  notice: null,
  pendingSwitch: null,
  mode: null,
  deviceName: null,
  supportsVolume: true,
  previewMessage: null,
  snippet: null,
}

/** "m:ss" para los tiempos del MiniPlayer (Figma: "0:58", "3:24"). */
export function formatPlaybackTime(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000))
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`
}

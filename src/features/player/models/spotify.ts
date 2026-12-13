/**
 * Tipos de Spotify. La vinculación de la cuenta vive en el backend (SPOT-01, commit 8388b6b):
 * Authorization Code con PKCE y secreto en el servidor, con los tokens cifrados en la base. El
 * navegador solo recibe access tokens de corta vida (GET /spotify/token).
 */

/** GET /api/v1/spotify/link → 200. */
export interface SpotifyAuthorizeUrl {
  authorize_url: string
}

/** GET /api/v1/spotify/token → 200 (`Cache-Control: no-store`). */
export interface SpotifyAccessToken {
  access_token: string
  /** Segundos de vida; el backend lo renueva si quedan menos de 5 minutos (5 a 60 min). */
  expires_in: number
}

/** Parámetro `reason` con que el backend vuelve a /configuracion?spotify=error. */
export type SpotifyLinkErrorReason = 'denied' | 'expired' | 'already_linked' | 'not_allowed' | 'failed'

/** Mensaje que se muestra en Configuración para un resultado de la vinculación. */
export const spotifyLinkMessage = (result: SpotifyLinkResult): string =>
  SPOTIFY_LINK_MESSAGES[result.status === 'linked' ? 'linked' : result.reason]

/** Resultado de la vuelta desde Spotify, leído de la URL de Configuración. */
export type SpotifyLinkResult = { status: 'linked' } | { status: 'error'; reason: SpotifyLinkErrorReason }

/**
 * Las dos apps de Spotify del proyecto están en modo desarrollo: solo entran las cuentas que el
 * equipo agrega a su lista de usuarios (decisión del propietario, 2026-12-12: se avisa en naranja al
 * vincular y al querer reproducir).
 */
export const SPOTIFY_NO_ACCESS_MESSAGE =
  'Tu cuenta de Spotify aún no tiene acceso. Pide al equipo de Junkbox que agregue tu correo de Spotify a las dos API.'

/** Mensajes de cada resultado (los sugeridos en docs/solicitudes.md del backend, SPOT-01). */
export const SPOTIFY_LINK_MESSAGES: Record<'linked' | SpotifyLinkErrorReason, string> = {
  linked: 'Tu cuenta de Spotify quedó vinculada.',
  denied: 'No se vinculó tu cuenta.',
  expired: 'El enlace venció; inténtalo de nuevo.',
  already_linked: 'Esa cuenta de Spotify ya está vinculada a otro usuario.',
  not_allowed: SPOTIFY_NO_ACCESS_MESSAGE,
  failed: 'No se pudo vincular; inténtalo más tarde.',
}

const LINK_ERROR_REASONS: readonly SpotifyLinkErrorReason[] = ['denied', 'expired', 'already_linked', 'not_allowed', 'failed']

/** Interpreta `?spotify=` y `?reason=` de la URL de Configuración. `null` si no viene de Spotify. */
export function parseSpotifyLinkResult(value: string | null, reason: string | null): SpotifyLinkResult | null {
  if (value === 'linked') return { status: 'linked' }
  if (value !== 'error') return null
  return { status: 'error', reason: LINK_ERROR_REASONS.find((known) => known === reason) ?? 'failed' }
}

/** Dispositivo de Spotify Connect (GET /v1/me/player/devices y `device` de /me/player). */
export interface SpotifyDevice {
  id: string | null
  name: string
  /** "Computer", "Smartphone", "Tablet", "Speaker"… */
  type: string
  is_active: boolean
  volume_percent: number | null
  supports_volume: boolean
}

/** GET /v1/tracks/{id} (campos que se usan). */
export interface SpotifyTrack {
  id: string
  name: string
  duration_ms: number
  artists: { name: string }[]
  album: { images: { url: string }[] }
}

/** GET /v1/me/player (campos que se usan): qué suena, dónde y en qué punto. */
export interface SpotifyCurrentPlayback {
  is_playing: boolean
  device: SpotifyDevice
  progress_ms: number | null
  /** null si suena un anuncio o algo que no es una canción. */
  item: SpotifyTrack | null
}

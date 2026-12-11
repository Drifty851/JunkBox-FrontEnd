import { request } from '../../../shared/api/httpClient'
import type { SpotifyAccessToken, SpotifyAuthorizeUrl } from '../models/spotify'

/**
 * Adaptador de la vinculación de Spotify en el backend (SPOT-01, handlers_spotify.go; README del
 * backend, endpoints 36 a 39). Todo con Bearer. `503` si el servidor no tiene la vinculación
 * configurada.
 */
export const spotifyLinkApi = {
  /** GET /spotify/link → 200 { authorize_url }. La URL vale 10 minutos y una sola vez. */
  getAuthorizeUrl(accessToken: string): Promise<SpotifyAuthorizeUrl> {
    return request<SpotifyAuthorizeUrl>('/spotify/link', { accessToken })
  },

  /**
   * GET /spotify/token → 200 { access_token, expires_in } para el reproductor. 404 si no hay cuenta
   * vinculada (o el usuario quitó el acceso desde Spotify) · 429 / 503 con Retry-After.
   */
  getToken(accessToken: string): Promise<SpotifyAccessToken> {
    return request<SpotifyAccessToken>('/spotify/token', { accessToken })
  },

  /** DELETE /spotify/link → 204, también si no había cuenta vinculada. */
  unlink(accessToken: string): Promise<null> {
    return request<null>('/spotify/link', { method: 'DELETE', accessToken })
  },
}

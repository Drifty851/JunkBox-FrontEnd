import { ApiError } from '../../../shared/api/httpClient'
import { authService } from '../../auth/services/authService'
import { NOT_LINKED, SpotifyError } from '../infrastructure/spotifyApi'
import { spotifyLinkApi } from '../infrastructure/spotifyLinkApi'

const call = <T>(request: (token: string) => Promise<T>) => authService.withAccessToken(request)

/** Margen antes de que caduque el access token de Spotify para pedir otro. */
const RENEW_MARGIN_S = 60

/** Access token de Spotify en memoria (nunca se guarda). */
let memory: { userId: string; token: string; expiresAt: number } | null = null
let pending: Promise<string> | null = null

/**
 * Casos de uso de la vinculación con Spotify (SPOT-01). El backend guarda la vinculación y renueva
 * los tokens; aquí solo se inicia el flujo, se pide el access token para el reproductor y se
 * desvincula. Si la cuenta está vinculada lo dice `user.spotify` (GET /auth/me).
 */
export const spotifyAuthService = {
  /** Inicia la vinculación: pide la URL de consentimiento al backend y navega a ella. */
  async startLink(): Promise<void> {
    const { authorize_url } = await call((token) => spotifyLinkApi.getAuthorizeUrl(token))
    window.location.assign(authorize_url)
  },

  /**
   * Access token vigente para el reproductor: el de memoria o uno nuevo del backend, con una sola
   * petición a la vez. Sin cuenta vinculada (404) lanza un SpotifyError 401, como lo trata el
   * reproductor.
   */
  async getAccessToken(userId: string): Promise<string> {
    if (memory && memory.userId === userId && Date.now() < memory.expiresAt) return memory.token
    if (!pending) {
      pending = (async () => {
        try {
          const { access_token, expires_in } = await call((token) => spotifyLinkApi.getToken(token))
          memory = { userId, token: access_token, expiresAt: Date.now() + Math.max(0, expires_in - RENEW_MARGIN_S) * 1000 }
          return access_token
        } catch (error) {
          if (error instanceof ApiError && error.status === 404) {
            memory = null
            throw new SpotifyError(401, 'Spotify no está vinculado.', NOT_LINKED)
          }
          if (error instanceof ApiError && (error.status === 429 || error.status === 503)) {
            throw new SpotifyError(error.status, 'Spotify no responde en este momento. Inténtalo en unos segundos.')
          }
          throw error
        }
      })().finally(() => {
        pending = null
      })
    }
    return pending
  },

  /** Desvincula la cuenta en el backend y olvida el token en memoria. */
  async unlink(): Promise<void> {
    await call((token) => spotifyLinkApi.unlink(token))
    memory = null
  },

  /**
   * Olvida el token en memoria para pedir uno nuevo al backend (Spotify lo rechazó o el SDK perdió la
   * sesión, por ejemplo al cerrar la app de escritorio).
   */
  invalidate(): void {
    memory = null
  },

  /** Olvida el token en memoria (al cerrar sesión; la vinculación sigue en el backend). */
  forget(): void {
    memory = null
  },
}

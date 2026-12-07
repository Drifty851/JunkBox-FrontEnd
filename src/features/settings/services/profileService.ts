import type { UserProfile } from '../../auth/models/auth.types'
import { authService } from '../../auth/services/authService'
import { profileApi } from '../infrastructure/profileApi'
import type { UpdateProfileRequest } from '../models/settings'

/** Edición del perfil propio (USER-01): nombre, username, foto y la petición de cambio de correo. */
export const profileService = {
  updateProfile(changes: UpdateProfileRequest): Promise<UserProfile> {
    return authService.withAccessToken((token) => profileApi.update(changes, token))
  },

  /** Envía el enlace de confirmación al correo nuevo. Devuelve el mensaje del backend. */
  async requestEmailChange(email: string, password: string): Promise<string> {
    const response = await authService.withAccessToken((token) => profileApi.requestEmailChange({ email, password }, token))
    return response.message
  },

  /** Foto por enlace; `null` vuelve al robot por defecto. */
  setAvatarUrl(url: string | null): Promise<UserProfile> {
    return authService.withAccessToken((token) => profileApi.update({ avatar_url: url === null ? null : url.trim() }, token))
  },
}

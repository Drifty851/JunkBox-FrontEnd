import type { UserProfile } from '../../auth/models/auth.types'
import { authService } from '../../auth/services/authService'
import { profileApi } from '../infrastructure/profileApi'
import type { UpdateProfileRequest } from '../models/settings'

/** Edición del perfil propio (USER-01): nombre, username y foto. El correo tiene su propio flujo. */
export const profileService = {
  updateProfile(changes: UpdateProfileRequest): Promise<UserProfile> {
    return authService.withAccessToken((token) => profileApi.update(changes, token))
  },

  /** Foto por enlace; `null` vuelve al robot por defecto. */
  setAvatarUrl(url: string | null): Promise<UserProfile> {
    return authService.withAccessToken((token) => profileApi.update({ avatar_url: url === null ? null : url.trim() }, token))
  },
}

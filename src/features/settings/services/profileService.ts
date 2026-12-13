import { shrinkAvatar } from './avatarResize'
import type { UserProfile } from '../../auth/models/auth.types'
import { authService } from '../../auth/services/authService'
import { profileApi } from '../infrastructure/profileApi'
import type { AvatarCrop } from '../models/avatarCrop'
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

  /**
   * Sube una foto del dispositivo. Sin `crop`, el servidor toma el cuadrado central. Las fotos
   * grandes se reducen antes en el navegador (`shrinkAvatar`).
   */
  async uploadAvatar(original: File, originalCrop: AvatarCrop | null): Promise<UserProfile> {
    const { file, crop } = await shrinkAvatar(original, originalCrop)
    const form = new FormData()
    form.append('file', file)
    if (crop) {
      form.append('x', String(crop.x))
      form.append('y', String(crop.y))
      form.append('size', String(crop.size))
    }
    return authService.withAccessToken((token) => profileApi.uploadAvatar(form, token))
  },

  /** Foto por enlace; `null` vuelve al robot por defecto. */
  setAvatarUrl(url: string | null): Promise<UserProfile> {
    return authService.withAccessToken((token) => profileApi.update({ avatar_url: url === null ? null : url.trim() }, token))
  },
}

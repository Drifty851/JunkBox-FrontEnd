import { request } from '../../../shared/api/httpClient'
import type { MessageResponse, UserProfile } from '../../auth/models/auth.types'
import { rethrowWrongPassword } from '../../auth/models/wrongPasswordError'
import type { UpdateProfileRequest } from '../models/settings'

/**
 * Adaptador del perfil propio (USER-01, backend handlers_profile.go). Con Bearer.
 * Errores: 400 validación · 401 · 409 "el username ya está registrado" · 429 si el username se
 * cambió hace menos de 30 días (el mensaje incluye la fecha en RFC 3339).
 */
export const profileApi = {
  /**
   * POST /users/me/avatar (multipart/form-data: `file` y, opcionales y juntos, `x`, `y`, `size`)
   * → 200 UserProfile con el `avatar_url` nuevo (USER-06). Errores: 400 formato, dimensiones o
   * recorte · 401 · 413 más de 5 MB · 429 con Retry-After (5 seguidas, 10 por hora) · 503 si el
   * servidor no tiene PUBLIC_BASE_URL.
   */
  uploadAvatar(form: FormData, accessToken: string): Promise<UserProfile> {
    return request<UserProfile>('/users/me/avatar', { method: 'POST', body: form, accessToken })
  },

  /** PATCH /users/me → 200 UserProfile con los cambios aplicados. */
  update(changes: UpdateProfileRequest, accessToken: string): Promise<UserProfile> {
    return request<UserProfile>('/users/me', { method: 'PATCH', body: changes, accessToken })
  },

  /**
   * POST /users/me/email { email, password } → 200 { message } (envía el enlace al correo nuevo;
   * el correo no cambia hasta confirmarlo) · 400 · 401 "credenciales inválidas" si la contraseña
   * no es correcta (WrongPasswordError) · 409 "el email ya está registrado" · 429 (3 por hora).
   */
  requestEmailChange(body: { email: string; password: string }, accessToken: string): Promise<MessageResponse> {
    return request<MessageResponse>('/users/me/email', { method: 'POST', body, accessToken }).catch((error: unknown) =>
      rethrowWrongPassword(error, 'credenciales inválidas'),
    )
  },
}

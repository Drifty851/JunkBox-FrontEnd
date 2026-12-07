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

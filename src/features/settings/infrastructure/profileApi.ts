import { request } from '../../../shared/api/httpClient'
import type { UserProfile } from '../../auth/models/auth.types'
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
}

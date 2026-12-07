import { request } from '../../../shared/api/httpClient'
import type { RecommendationFrequency, UserPreferences } from '../models/settings'

/**
 * Adaptador de las preferencias del usuario (PREF-01, backend handlers_preferences.go). Con Bearer.
 * Errores: 400 valor fuera de la lista, null o campo desconocido · 401.
 */
export const preferencesApi = {
  /** GET /users/me/preferences → 200 UserPreferences ("weekly" si nunca se guardaron). */
  get(accessToken: string, signal?: AbortSignal): Promise<UserPreferences> {
    return request<UserPreferences>('/users/me/preferences', { accessToken, signal })
  },

  /** PATCH /users/me/preferences { recommendation_frequency } → 200 UserPreferences (todas). */
  setRecommendationFrequency(value: RecommendationFrequency, accessToken: string): Promise<UserPreferences> {
    return request<UserPreferences>('/users/me/preferences', {
      method: 'PATCH',
      body: { recommendation_frequency: value },
      accessToken,
    })
  },
}

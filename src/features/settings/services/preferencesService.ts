import { authService } from '../../auth/services/authService'
import { preferencesApi } from '../infrastructure/preferencesApi'
import type { RecommendationFrequency, UserPreferences } from '../models/settings'

/** Preferencias del usuario (PREF-01). Por ahora solo la frecuencia de recomendaciones. */
export const preferencesService = {
  getPreferences(signal?: AbortSignal): Promise<UserPreferences> {
    return authService.withAccessToken((token) => preferencesApi.get(token, signal))
  },

  /** PATCH parcial: solo se envía la frecuencia; el resto de preferencias no cambia. */
  setRecommendationFrequency(value: RecommendationFrequency): Promise<UserPreferences> {
    return authService.withAccessToken((token) => preferencesApi.setRecommendationFrequency(value, token))
  },
}

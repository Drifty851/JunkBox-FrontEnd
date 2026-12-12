import { request } from '../../../shared/api/httpClient'
import type { HomeResponse } from '../models/home.types'

/** Adaptador de GET /api/v1/home (backend handlers_home.go). Bearer. Errores: 400 `limit` · 401. */
export const homeApi = {
  /**
   * GET /home?limit=&tz= → 200 HomeResponse. `limit` de 1 a 50 (por defecto 8). `tz` (IANA) decide
   * la medianoche en que se renuevan las recomendaciones según la frecuencia del usuario (PREF-02).
   */
  getHome(limit: number, timezone: string | undefined, accessToken: string, signal?: AbortSignal): Promise<HomeResponse> {
    const query = new URLSearchParams({ limit: String(limit) })
    if (timezone) query.set('tz', timezone)
    return request<HomeResponse>(`/home?${query.toString()}`, { accessToken, signal })
  },
}

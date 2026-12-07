import { useEffect, useState } from 'react'
import { ApiError } from '../../../shared/api/httpClient'
import { useAuth } from '../../auth/controllers/authContext'
import { toUserMessage } from '../../auth/services/errorMessages'
import { useLoad } from '../../catalog/controllers/useLoad'
import { DEFAULT_FREQUENCY, type RecommendationFrequency, type UserPreferences } from '../models/settings'
import { preferencesService } from '../services/preferencesService'

const loadPreferences = (_key: string, signal: AbortSignal): Promise<UserPreferences> => preferencesService.getPreferences(signal)

/** Clave del navegador donde se guardaba la frecuencia antes de PREF-01 (2026-12-01 a 2026-12-06). */
const legacyStorageKey = (userId: string) => `junkbox.recommendationFrequency.${userId}`

type SaveStatus = 'idle' | 'saving' | 'saved' | 'error'

interface Choice {
  userId: string | undefined
  /** Último valor que confirmó el servidor con PATCH (null: aún no se cambió en esta visita). */
  confirmed: RecommendationFrequency | null
  /** Valor elegido mientras se guarda; se muestra al instante. */
  pending: RecommendationFrequency | null
  status: SaveStatus
  message: string | null
}

const initialChoice = (userId: string | undefined): Choice => ({ userId, confirmed: null, pending: null, status: 'idle', message: null })

/**
 * "Frecuencia de recomendaciones" (CU-17), guardada en el servidor (PREF-01): GET al abrir
 * Configuración y PATCH al elegir. El cambio se ve al instante; si el PATCH falla, vuelve a la
 * opción anterior y muestra el error. El backend todavía no usa el valor para nada (decisión del
 * propietario, 2026-12-06: sin aviso en pantalla). Lo que se guardaba en el navegador se descarta.
 */
export function useRecommendationFrequency() {
  const { user, logout } = useAuth()
  const userId = user?.id
  const [load] = useLoad(userId ? `preferences:${userId}` : null, loadPreferences)
  const [stored, setChoice] = useState<Choice>(() => initialChoice(userId))
  const choice = stored.userId === userId ? stored : initialChoice(userId)

  useEffect(() => {
    if (!userId) return
    try {
      localStorage.removeItem(legacyStorageKey(userId))
    } catch {
      // Sin almacenamiento disponible: no hay nada que borrar.
    }
  }, [userId])

  const loaded = load.status === 'ready' ? load.data.recommendation_frequency : DEFAULT_FREQUENCY
  const value = choice.pending ?? choice.confirmed ?? loaded
  const loading = load.status === 'loading' || load.status === 'idle'
  const saving = choice.status === 'saving'

  async function choose(next: RecommendationFrequency) {
    if (saving || next === value) return
    setChoice({ ...choice, pending: next, status: 'saving', message: null })
    try {
      const saved = await preferencesService.setRecommendationFrequency(next)
      setChoice({ userId, confirmed: saved.recommendation_frequency, pending: null, status: 'saved', message: null })
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        void logout()
        return
      }
      // Sin `pending`, se vuelve a mostrar la opción anterior (la confirmada o la cargada).
      setChoice({ ...choice, pending: null, status: 'error', message: toUserMessage(error) })
    }
  }

  const message =
    choice.status === 'error'
      ? choice.message
      : load.status === 'error'
        ? 'No pudimos cargar tu preferencia. Puedes elegirla de nuevo.'
        : null

  return {
    value,
    loading,
    saving,
    saved: choice.status === 'saved',
    message,
    choose: (next: RecommendationFrequency) => void choose(next),
  }
}

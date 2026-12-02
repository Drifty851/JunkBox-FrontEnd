import { useState } from 'react'
import { useAuth } from '../../auth/controllers/authContext'
import { DEFAULT_FREQUENCY, FREQUENCY_OPTIONS, type RecommendationFrequency } from '../models/settings'

const storageKey = (userId: string) => `junkbox.recommendationFrequency.${userId}`
const isFrequency = (value: string | null): value is RecommendationFrequency => FREQUENCY_OPTIONS.some((o) => o.value === value)

function read(userId: string | undefined): RecommendationFrequency {
  if (!userId) return DEFAULT_FREQUENCY
  try {
    const value = localStorage.getItem(storageKey(userId))
    return isFrequency(value) ? value : DEFAULT_FREQUENCY
  } catch {
    return DEFAULT_FREQUENCY
  }
}

/**
 * "Frecuencia de recomendaciones" (CU-17). TEMPORAL hasta PREF-01 (decisión del propietario,
 * 2026-12-01): la elección se guarda en este navegador, por usuario, y se recuerda al volver. No
 * llega al servidor ni cambia cuándo se generan las recomendaciones. Cuando exista
 * GET/PUT /users/me/preferences, solo cambia este archivo.
 */
export function useRecommendationFrequency() {
  const { user } = useAuth()
  const userId = user?.id
  const [stored, setStored] = useState<{ userId: string | undefined; value: RecommendationFrequency; saved: boolean }>(() => ({
    userId,
    value: read(userId),
    saved: false,
  }))
  const current = stored.userId === userId ? stored : { userId, value: read(userId), saved: false }

  function choose(value: RecommendationFrequency) {
    try {
      if (userId) localStorage.setItem(storageKey(userId), value)
    } catch {
      // Sin almacenamiento (modo privado estricto): la elección vale solo para esta visita.
    }
    setStored({ userId, value, saved: true })
  }

  return { value: current.value, saved: current.saved, choose }
}

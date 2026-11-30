import { useCallback, useEffect, useState } from 'react'
import { ApiError } from '../../../shared/api/httpClient'
import { useAuth } from '../../auth/controllers/authContext'
import { toUserMessage } from '../../auth/services/errorMessages'
import type { UserSearchResult } from '../../social/models/social.types'
import { socialService } from '../../social/services/socialService'
import type { UserResult } from '../models/search.types'

export type UserSearchState =
  | { status: 'idle' }
  | { status: 'loading'; query: string }
  | { status: 'ready'; query: string; users: UserResult[] }
  | { status: 'error'; query: string; message: string }

type Outcome = { key: string; results: UserSearchResult[] } | { key: string; message: string }

/**
 * Búsqueda de usuarios del Buscador (GET /users/search, SEARCH-04), con la misma consulta de la
 * URL. El estado se deriva de la clave `intento:consulta`, sin setState síncrono en el efecto; la
 * búsqueda anterior se cancela y un 401 cierra la sesión.
 *
 * TEMPORAL hasta SEARCH-05 (decisión del propietario, 2026-11-28): la búsqueda no trae el número
 * de seguidores que Figma muestra en cada tarjeta, así que se pide el perfil de cada resultado
 * (GET /users/{id}) en paralelo. Las tarjetas aparecen sin esperar y el número llega después; si
 * un perfil falla, esa tarjeta va sin el número. Cuando el backend añada `followers_count` a la
 * búsqueda, se quita este paso.
 */
export function useUserSearch(query: string) {
  const { logout } = useAuth()
  const [attempt, setAttempt] = useState(0)
  const key = `${attempt}:${query}`
  const [outcome, setOutcome] = useState<Outcome | null>(null)
  const [counts, setCounts] = useState<{ key: string; values: Record<string, number> } | null>(null)

  useEffect(() => {
    if (query === '') return
    const controller = new AbortController()
    socialService
      .searchUsers(query, controller.signal)
      .then((page) => {
        setOutcome({ key, results: page.results })
        // TEMPORAL (SEARCH-05): seguidores de cada resultado.
        return Promise.allSettled(
          page.results.map((user) => socialService.getProfile(user.id, controller.signal).then((profile) => [user.id, profile.followers_count] as const)),
        )
      })
      .then((profiles) => {
        const values: Record<string, number> = {}
        for (const result of profiles) if (result.status === 'fulfilled') values[result.value[0]] = result.value[1]
        setCounts({ key, values })
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return
        if (error instanceof ApiError && error.status === 401) {
          void logout()
          return
        }
        setOutcome({ key, message: toUserMessage(error) })
      })
    return () => controller.abort()
  }, [key, query, logout])

  const retry = useCallback(() => setAttempt((value) => value + 1), [])

  let state: UserSearchState
  if (query === '') state = { status: 'idle' }
  else if (outcome?.key !== key) state = { status: 'loading', query }
  else if ('message' in outcome) state = { status: 'error', query, message: outcome.message }
  else {
    const known = counts?.key === key ? counts.values : {}
    state = {
      status: 'ready',
      query,
      users: outcome.results.map((user) => ({
        id: user.id,
        username: user.username,
        displayName: user.display_name,
        avatarUrl: user.avatar_url,
        followersCount: known[user.id] ?? null,
        following: user.followed_by_me,
      })),
    }
  }

  return { state, retry }
}

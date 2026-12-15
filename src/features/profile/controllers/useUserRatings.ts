import { useMemo } from 'react'
import { cursorErrorMessage, useCursorList, type CursorPage } from '../../../shared/hooks/useCursorList'
import { useAuth } from '../../auth/controllers/authContext'
import { toUserMessage } from '../../auth/services/errorMessages'
import type { UserRating } from '../../social/models/social.types'
import type { ReviewTargetType } from '../../reviews/models/review.types'
import { socialService } from '../../social/services/socialService'

const ratingId = (rating: UserRating) => rating.id

/**
 * "Historial de Calificaciones" / "Calificaciones" del perfil (PROF-02, backend 2026-12-12): GET
 * /users/{id}/ratings, del último cambio de puntaje al más antiguo, con scroll infinito. Sirve para
 * mi perfil y para el de otros (`userId` es el UUID del perfil abierto).
 */
/** `targetType`: filtro del menú de la pestaña (null = todo). */
export function useUserRatings(userId: string, targetType: ReviewTargetType | null = null) {
  const { logout } = useAuth()
  const toMessage = useMemo(() => cursorErrorMessage(logout, toUserMessage), [logout])
  const loadPage = useMemo(
    () =>
      async (cursor: string | null, signal: AbortSignal): Promise<CursorPage<UserRating>> => {
        const page = await socialService.getUserRatingsPage(userId, cursor, signal, targetType)
        return { items: page.ratings, nextCursor: page.next_cursor }
      },
    [userId, targetType],
  )
  return useCursorList(`user-ratings:${userId}:${targetType ?? 'all'}`, { loadPage, getId: ratingId, toMessage })
}

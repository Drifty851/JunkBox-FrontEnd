import { useMemo } from 'react'
import { cursorErrorMessage, useCursorList, type CursorPage } from '../../../shared/hooks/useCursorList'
import { useAuth } from '../../auth/controllers/authContext'
import { toUserMessage } from '../../auth/services/errorMessages'
import type { Review } from '../../reviews/models/review.types'
import type { ReviewTargetType } from '../../reviews/models/review.types'
import { socialService } from '../../social/services/socialService'

const reviewId = (review: Review) => review.id

/**
 * Pestaña "Mis Reseñas" / "Reseñas" del perfil (PROF-01, backend 2026-12-12): GET
 * /users/{id}/reviews, de la más reciente a la más antigua, con scroll infinito. Sirve para mi
 * perfil y para el de otros (`userId` es el UUID del perfil abierto).
 */
/** `targetType`: filtro del menú de la pestaña (null = todo). */
export function useUserReviews(userId: string, targetType: ReviewTargetType | null = null) {
  const { logout } = useAuth()
  const toMessage = useMemo(() => cursorErrorMessage(logout, toUserMessage), [logout])
  const loadPage = useMemo(
    () =>
      async (cursor: string | null, signal: AbortSignal): Promise<CursorPage<Review>> => {
        const page = await socialService.getUserReviewsPage(userId, cursor, signal, targetType)
        return { items: page.reviews, nextCursor: page.next_cursor }
      },
    [userId, targetType],
  )
  return useCursorList(`user-reviews:${userId}:${targetType ?? 'all'}`, { loadPage, getId: reviewId, toMessage })
}

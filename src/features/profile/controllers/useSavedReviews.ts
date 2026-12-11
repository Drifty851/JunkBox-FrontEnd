import { useMemo } from 'react'
import { cursorErrorMessage, useCursorList, type CursorPage } from '../../../shared/hooks/useCursorList'
import { useAuth } from '../../auth/controllers/authContext'
import { toUserMessage } from '../../auth/services/errorMessages'
import type { SavedReview } from '../../social/models/social.types'
import { socialService } from '../../social/services/socialService'

const reviewId = (review: SavedReview) => review.id

async function loadPage(cursor: string | null, signal: AbortSignal): Promise<CursorPage<SavedReview>> {
  const page = await socialService.getSavedReviewsPage(cursor, signal)
  return { items: page.reviews, nextCursor: page.next_cursor }
}

/**
 * Pestaña "Guardadas" de mi perfil (REV-01, decisión del propietario 2026-12-10): GET
 * /users/me/saved-reviews, del guardado más reciente al más antiguo, con scroll infinito. Al abrir
 * la pestaña se pide de nuevo la primera página; una reseña que quito mientras la veo se queda en la
 * lista (con el bookmark vacío) hasta volver a entrar, para que no salte el contenido.
 */
export function useSavedReviews(userId: string) {
  const { logout } = useAuth()
  const toMessage = useMemo(() => cursorErrorMessage(logout, toUserMessage), [logout])
  return useCursorList(`saved:${userId}`, { loadPage, getId: reviewId, toMessage })
}

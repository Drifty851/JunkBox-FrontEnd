import { useParams } from 'react-router'
import { useAuth } from '../../auth/controllers/authContext'
import { useLoad } from '../../catalog/controllers/useLoad'
import { loadReviewDetail } from '../services/reviewDetailService'
import { useReviewComments } from './useReviewComments'

/**
 * Controlador de la Reseña Completa: la reseña y lo reseñado (GET /reviews/{id} y GET /music/…) y
 * sus comentarios (`useReviewComments`, 2026-12-01). Los Me gusta de la reseña van por SocialProvider.
 */
export function useReviewDetailController() {
  const { user } = useAuth()
  const { id = '' } = useParams()
  const [state, retry] = useLoad(id, loadReviewDetail)
  const comments = useReviewComments(id, state.status === 'ready' ? state.data.review.comments_count : 0)
  return { user, state, retry, comments }
}

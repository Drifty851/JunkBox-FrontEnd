import type { ReviewTargetType } from '../../reviews/models/review.types'
import { browserTimezone } from '../../../shared/utils/browserTimezone'
import { authService } from '../../auth/services/authService'
import { socialApi } from '../infrastructure/socialApi'
import type {
  CommentPage,
  ConnectionKind,
  ConnectionsPage,
  FeedPage,
  FeedTab,
  LikeResult,
  PublicProfile,
  ReviewComment,
  SavedReviewsPage,
  UserRatingsPage,
  UserReviewsPage,
  SaveResult,
  UserSearchPage,
  UserSuggestion,
} from '../models/social.types'

const call = <T>(request: (token: string) => Promise<T>) => authService.withAccessToken(request)

/** Reseñas por página del feed (backend: 1..50, por defecto 20). */
const FEED_PAGE_SIZE = 20
/** Personas por página de seguidores y seguidos. */
const CONNECTIONS_PAGE_SIZE = 20
/** Resultados de la búsqueda de usuarios (el backend admite hasta 50, sin paginación). */
const USER_SEARCH_LIMIT = 20
/** Largo máximo de la consulta de usuarios en el backend. */
const USER_QUERY_MAX = 100
/** Comentarios por página (backend: 1..50). */
const COMMENTS_PAGE_SIZE = 20

/** Casos de uso sociales (HOME-04, HOME-05). */
export const socialService = {
  /** Una página del feed. Sin `cursor`, la primera. */
  getFeedPage(tab: FeedTab, cursor: string | null, signal?: AbortSignal): Promise<FeedPage> {
    const timezone = tab === 'popular' ? browserTimezone() : undefined
    return call((token) => socialApi.getFeed({ tab, timezone, limit: FEED_PAGE_SIZE, cursor }, token, signal))
  },

  /**
   * Usuarios sugeridos ("Conecta por lo que suena"). Con la zona del navegador, se renuevan a la
   * medianoche local según la frecuencia elegida en Configuración (PREF-02).
   */
  async getSuggestions(limit: number, signal?: AbortSignal): Promise<UserSuggestion[]> {
    const page = await call((token) => socialApi.getSuggestions(limit, browserTimezone(), token, signal))
    return page.users
  },

  /** Personas cuyo nombre o @usuario coincide con la consulta (Buscador · Usuarios). */
  searchUsers(query: string, signal?: AbortSignal): Promise<UserSearchPage> {
    return call((token) => socialApi.searchUsers(query.slice(0, USER_QUERY_MAX), USER_SEARCH_LIMIT, token, signal))
  },

  /** Perfil público de una persona (por username o id). */
  getProfile(idOrUsername: string, signal?: AbortSignal): Promise<PublicProfile> {
    return call((token) => socialApi.getProfile(idOrUsername, token, signal))
  },

  /** Una página de seguidores o seguidos. Sin `cursor`, la primera. */
  getConnectionsPage(idOrUsername: string, kind: ConnectionKind, cursor: string | null, signal?: AbortSignal): Promise<ConnectionsPage> {
    return call((token) => socialApi.getConnections(idOrUsername, kind, { limit: CONNECTIONS_PAGE_SIZE, cursor }, token, signal))
  },

  /** Seguir o dejar de seguir a una persona. */
  setFollowing(userId: string, follow: boolean): Promise<PublicProfile> {
    return call((token) => socialApi.setFollowing(userId, follow, token))
  },

  /** Dar o quitar Me gusta a una reseña. */
  setLiked(reviewId: string, like: boolean): Promise<LikeResult> {
    return call((token) => socialApi.setLiked(reviewId, like, token))
  },

  /** Guardar o quitar una reseña de mis guardados (REV-01). */
  setSaved(reviewId: string, save: boolean): Promise<SaveResult> {
    return call((token) => socialApi.setSaved(reviewId, save, token))
  },

  /** Una página de mis reseñas guardadas. Sin `cursor`, la primera. */
  getSavedReviewsPage(cursor: string | null, signal?: AbortSignal): Promise<SavedReviewsPage> {
    return call((token) => socialApi.getSavedReviews({ limit: FEED_PAGE_SIZE, cursor }, token, signal))
  },

  /** Una página de las reseñas de un usuario (PROF-01). Sin `cursor`, la primera. */
  getUserReviewsPage(userId: string, cursor: string | null, signal?: AbortSignal, targetType: ReviewTargetType | null = null): Promise<UserReviewsPage> {
    return call((token) => socialApi.getUserReviews(userId, { limit: FEED_PAGE_SIZE, cursor, targetType }, token, signal))
  },

  /** Una página del historial de calificaciones de un usuario (PROF-02). Sin `cursor`, la primera. */
  getUserRatingsPage(userId: string, cursor: string | null, signal?: AbortSignal, targetType: ReviewTargetType | null = null): Promise<UserRatingsPage> {
    return call((token) => socialApi.getUserRatings(userId, { limit: FEED_PAGE_SIZE, cursor, targetType }, token, signal))
  },

  /** Una página de comentarios principales de una reseña o de respuestas de un comentario. */
  getCommentsPage(kind: 'review' | 'replies', id: string, cursor: string | null, signal?: AbortSignal): Promise<CommentPage> {
    return call((token) => socialApi.getComments(kind, id, { limit: COMMENTS_PAGE_SIZE, cursor }, token, signal))
  },

  /** Publica un comentario o, con `parentId`, una respuesta. */
  createComment(reviewId: string, content: string, parentId: string | null): Promise<ReviewComment> {
    return call((token) => socialApi.createComment(reviewId, content, parentId, token))
  },

  updateComment(commentId: string, content: string): Promise<ReviewComment> {
    return call((token) => socialApi.updateComment(commentId, content, token))
  },

  deleteComment(commentId: string): Promise<{ message: string }> {
    return call((token) => socialApi.deleteComment(commentId, token))
  },
}

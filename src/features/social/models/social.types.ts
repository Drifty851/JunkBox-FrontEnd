import type { Review, ReviewAuthor, ReviewTarget, ReviewTargetType } from '../../reviews/models/review.types'

/**
 * Contrato del módulo social del backend (commits b2968e8 y 7523d54, HOME-04 y HOME-05).
 * Fuente: domain/social.go y README del backend (endpoints 24 a 28).
 */

/** Pestañas del feed: "Para ti (Popular)" y "Siguiendo". */
export type FeedTab = 'popular' | 'following'

/** GET /feed → 200. `next_cursor` null = última página. */
export interface FeedPage {
  tab: FeedTab
  /** Solo en `popular`. */
  timezone?: string
  limit: number
  next_cursor: string | null
  reviews: Review[]
}

export interface SuggestionArtist {
  id: string
  name: string
  image_url: string | null
}

/** Motivo de la sugerencia. `text` viene listo para mostrar ("También escucha Hoke"). */
export interface SuggestionReason {
  type: 'common_artists' | 'similar_taste' | 'popular'
  text: string
  common_count: number
  artists: SuggestionArtist[] | null
  similarity: number | null
}

export interface UserSuggestion extends ReviewAuthor {
  reason: SuggestionReason
}

/** GET /users/suggestions → 200. `computed_at` null si el usuario aún no tiene sugerencias propias. */
export interface SuggestionPage {
  limit: number
  computed_at: string | null
  users: UserSuggestion[]
}

/** Perfil público (GET /users/{id} y respuesta de POST/DELETE /users/{id}/follow). */
/** Estadísticas de calificaciones (PROF-03). `average_score` con 2 decimales, o null sin votos. */
export interface RatingStats {
  ratings_count: number
  average_score: number | null
  /** Votos de exactamente 5 estrellas. */
  five_star_count: number
}

export interface PublicProfile extends ReviewAuthor, RatingStats {
  created_at: string
  followers_count: number
  following_count: number
  reviews_count: number
  followed_by_me: boolean
  is_me: boolean
  /** Desglose por tipo; las tres claves llegan siempre (PROF-03). */
  ratings_by_type: Record<ReviewTargetType, RatingStats>
}

/** POST/DELETE /reviews/{id}/like → 200. */
export interface LikeResult {
  review_id: string
  liked: boolean
  likes_count: number
}

/** POST/DELETE /reviews/{id}/save → 200 (REV-01). Sin contador: los guardados son privados. */
export interface SaveResult {
  review_id: string
  saved: boolean
}

/** Reseña guardada: la misma `Review` con la fecha en que la guardé. */
export interface SavedReview extends Review {
  saved_at: string
}

/** GET /users/me/saved-reviews → 200, del guardado más reciente al más antiguo, con cursor. */
export interface SavedReviewsPage {
  limit: number
  next_cursor: string | null
  reviews: SavedReview[]
}

/**
 * GET /users/{id}/reviews → 200 (PROF-01): reseñas de un usuario, de la más reciente a la más
 * antigua (por fecha de publicación), con cursor. `total` cuenta todas, con el filtro aplicado.
 */
export interface UserReviewsPage {
  user_id: string
  target_type: string | null
  limit: number
  total: number
  next_cursor: string | null
  reviews: Review[]
}

/** Calificación del historial de un perfil (PROF-02), con el resumen de lo calificado. */
export interface UserRating {
  id: string
  score: number
  created_at: string
  /** Último cambio de puntaje: ordena el historial. */
  updated_at: string
  /** Reseña del mismo usuario sobre lo calificado, o null. */
  review_id: string | null
  target: ReviewTarget
}

/** GET /users/{id}/ratings → 200 (PROF-02): del último cambio de puntaje al más antiguo, con cursor. */
export interface UserRatingsPage {
  user_id: string
  target_type: string | null
  limit: number
  total: number
  next_cursor: string | null
  ratings: UserRating[]
}

/** Seguidores o seguidos. */
export type ConnectionKind = 'followers' | 'following'

/** Persona de una lista de seguidores o seguidos. */
export interface ConnectionUser extends ReviewAuthor {
  followed_at: string
  /** Si yo la sigo (para el botón). */
  followed_by_me: boolean
}

/** GET /users/{id}/followers · /following → 200. `next_cursor` null = última página. */
export interface ConnectionsPage {
  user_id: string
  limit: number
  next_cursor: string | null
  users: ConnectionUser[]
}

/** Resultado de GET /users/search (SEARCH-04). No trae el número de seguidores (SEARCH-05). */
export interface UserSearchResult extends ReviewAuthor {
  followed_by_me: boolean
}

/** GET /users/search?q=&limit= → 200. Sin paginación (`limit` 1..50); excluye a quien busca. */
export interface UserSearchPage {
  query: string
  count: number
  results: UserSearchResult[]
}

/**
 * Comentario de una reseña (GET /reviews/{id}/comments, GET /comments/{id}/replies). Hilos de un
 * nivel: las respuestas tienen `parent_id` del comentario principal. Al borrar, el backend lo
 * conserva con `deleted: true` y `content: null` para no perder sus respuestas. Si su autor eliminó
 * la cuenta (USER-05), un comentario principal eliminado llega con `author: null`.
 */
export interface ReviewComment {
  id: string
  review_id: string
  parent_id: string | null
  author: ReviewAuthor | null
  content: string | null
  deleted: boolean
  replies_count: number
  created_at: string
  updated_at: string
}

/** Página de comentarios o de respuestas, del más antiguo al más nuevo, con cursor. */
export interface CommentPage {
  review_id: string
  parent_id: string | null
  limit: number
  next_cursor: string | null
  comments: ReviewComment[]
}

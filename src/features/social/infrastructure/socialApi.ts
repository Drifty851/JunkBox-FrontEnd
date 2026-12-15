import type { ReviewTargetType } from '../../reviews/models/review.types'
import { request } from '../../../shared/api/httpClient'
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
  SuggestionPage,
  UserSearchPage,
} from '../models/social.types'

/**
 * Adaptador de las rutas sociales del backend (handlers_social.go). Todo con Bearer.
 * Errores: 400 parámetro inválido (tab, tz, cursor, limit) o seguirse a uno mismo · 401 · 404.
 */
export const socialApi = {
  /** GET /feed?tab=&tz=&limit=&cursor= → 200 FeedPage. `tz` solo aplica a `popular`. */
  getFeed(
    params: { tab: FeedTab; timezone?: string; limit?: number; cursor?: string | null },
    accessToken: string,
    signal?: AbortSignal,
  ): Promise<FeedPage> {
    const query = new URLSearchParams({ tab: params.tab })
    if (params.timezone) query.set('tz', params.timezone)
    if (params.limit !== undefined) query.set('limit', String(params.limit))
    if (params.cursor) query.set('cursor', params.cursor)
    return request<FeedPage>(`/feed?${query.toString()}`, { accessToken, signal })
  },

  /** GET /users/suggestions?limit=&tz= → 200 SuggestionPage (`limit` 1..50; `tz` IANA, PREF-02). */
  getSuggestions(limit: number, timezone: string | undefined, accessToken: string, signal?: AbortSignal): Promise<SuggestionPage> {
    const query = new URLSearchParams({ limit: String(limit) })
    if (timezone) query.set('tz', timezone)
    return request<SuggestionPage>(`/users/suggestions?${query.toString()}`, { accessToken, signal })
  },

  /** GET /users/{id} (UUID o username) → 200 PublicProfile · 404 si no existe. */
  getProfile(idOrUsername: string, accessToken: string, signal?: AbortSignal): Promise<PublicProfile> {
    return request<PublicProfile>(`/users/${encodeURIComponent(idOrUsername)}`, { accessToken, signal })
  },

  /** GET /users/{id}/followers | /following?limit=&cursor= → 200 ConnectionsPage · 404 si no existe. */
  getConnections(
    idOrUsername: string,
    kind: ConnectionKind,
    params: { limit?: number; cursor?: string | null },
    accessToken: string,
    signal?: AbortSignal,
  ): Promise<ConnectionsPage> {
    const query = new URLSearchParams()
    if (params.limit !== undefined) query.set('limit', String(params.limit))
    if (params.cursor) query.set('cursor', params.cursor)
    const search = query.toString()
    const suffix = search ? `?${search}` : ''
    return request<ConnectionsPage>(`/users/${encodeURIComponent(idOrUsername)}/${kind}${suffix}`, { accessToken, signal })
  },

  /** GET /users/search?q=&limit= → 200 UserSearchPage · 400 si `q` está vacía o pasa de 100 caracteres. */
  searchUsers(query: string, limit: number, accessToken: string, signal?: AbortSignal): Promise<UserSearchPage> {
    const params = new URLSearchParams({ q: query, limit: String(limit) })
    return request<UserSearchPage>(`/users/search?${params.toString()}`, { accessToken, signal })
  },

  /** POST (seguir) o DELETE (dejar de seguir) /users/{id}/follow → 200 PublicProfile. Idempotente. */
  setFollowing(userId: string, follow: boolean, accessToken: string): Promise<PublicProfile> {
    return request<PublicProfile>(`/users/${encodeURIComponent(userId)}/follow`, { method: follow ? 'POST' : 'DELETE', accessToken })
  },

  /** POST (dar) o DELETE (quitar) /reviews/{id}/like → 200 LikeResult. Idempotente. */
  setLiked(reviewId: string, like: boolean, accessToken: string): Promise<LikeResult> {
    return request<LikeResult>(`/reviews/${encodeURIComponent(reviewId)}/like`, { method: like ? 'POST' : 'DELETE', accessToken })
  },

  /** POST (guardar) o DELETE (quitar) /reviews/{id}/save → 200 SaveResult. Idempotente · 404 (REV-01). */
  setSaved(reviewId: string, save: boolean, accessToken: string): Promise<SaveResult> {
    return request<SaveResult>(`/reviews/${encodeURIComponent(reviewId)}/save`, { method: save ? 'POST' : 'DELETE', accessToken })
  },

  /** GET /users/me/saved-reviews?limit=&cursor= → 200 SavedReviewsPage (REV-01). */
  getSavedReviews(params: { limit?: number; cursor?: string | null }, accessToken: string, signal?: AbortSignal): Promise<SavedReviewsPage> {
    const query = new URLSearchParams()
    if (params.limit !== undefined) query.set('limit', String(params.limit))
    if (params.cursor) query.set('cursor', params.cursor)
    const search = query.toString()
    return request<SavedReviewsPage>(search ? `/users/me/saved-reviews?${search}` : '/users/me/saved-reviews', { accessToken, signal })
  },

  /**
   * GET /users/{id}/reviews?limit=&cursor= → 200 UserReviewsPage (PROF-01). `{id}` es UUID o
   * username. 400 limit o cursor inválido · 401 · 404 si el usuario no existe.
   */
  getUserReviews(
    userId: string,
    params: { limit?: number; cursor?: string | null; targetType?: ReviewTargetType | null },
    accessToken: string,
    signal?: AbortSignal,
  ): Promise<UserReviewsPage> {
    const query = new URLSearchParams()
    if (params.limit !== undefined) query.set('limit', String(params.limit))
    if (params.cursor) query.set('cursor', params.cursor)
    // Filtro por tipo (`target_type` = song, album o artist); sin él, todo.
    if (params.targetType) query.set('target_type', params.targetType)
    const search = query.toString()
    const path = `/users/${encodeURIComponent(userId)}/reviews`
    return request<UserReviewsPage>(search ? `${path}?${search}` : path, { accessToken, signal })
  },

  /**
   * GET /users/{id}/ratings?limit=&cursor= → 200 UserRatingsPage (PROF-02). `{id}` es UUID o
   * username. 400 limit o cursor inválido · 401 · 404 si el usuario no existe.
   */
  getUserRatings(
    userId: string,
    params: { limit?: number; cursor?: string | null; targetType?: ReviewTargetType | null },
    accessToken: string,
    signal?: AbortSignal,
  ): Promise<UserRatingsPage> {
    const query = new URLSearchParams()
    if (params.limit !== undefined) query.set('limit', String(params.limit))
    if (params.cursor) query.set('cursor', params.cursor)
    // Filtro por tipo (`target_type` = song, album o artist); sin él, todo.
    if (params.targetType) query.set('target_type', params.targetType)
    const search = query.toString()
    const path = `/users/${encodeURIComponent(userId)}/ratings`
    return request<UserRatingsPage>(search ? `${path}?${search}` : path, { accessToken, signal })
  },

  /**
   * GET /reviews/{id}/comments (comentarios principales) o /comments/{id}/replies (respuestas de
   * un comentario principal) con ?limit=&cursor= → 200 CommentPage · 404 si no existe.
   */
  getComments(kind: 'review' | 'replies', id: string, params: { limit?: number; cursor?: string | null }, accessToken: string, signal?: AbortSignal): Promise<CommentPage> {
    const query = new URLSearchParams()
    if (params.limit !== undefined) query.set('limit', String(params.limit))
    if (params.cursor) query.set('cursor', params.cursor)
    const base = kind === 'review' ? `/reviews/${encodeURIComponent(id)}/comments` : `/comments/${encodeURIComponent(id)}/replies`
    const search = query.toString()
    return request<CommentPage>(search ? `${base}?${search}` : base, { accessToken, signal })
  },

  /**
   * POST /reviews/{id}/comments { content, parent_id? } → 201 ReviewComment. Con `parent_id` de una
   * respuesta, el backend la cuelga del comentario principal. 400 si el texto está vacío o pasa de 1000.
   */
  createComment(reviewId: string, content: string, parentId: string | null, accessToken: string): Promise<ReviewComment> {
    return request<ReviewComment>(`/reviews/${encodeURIComponent(reviewId)}/comments`, {
      method: 'POST',
      body: parentId ? { content, parent_id: parentId } : { content },
      accessToken,
    })
  },

  /** PUT /comments/{id} { content } → 200 ReviewComment · 403 si no es el autor. */
  updateComment(commentId: string, content: string, accessToken: string): Promise<ReviewComment> {
    return request<ReviewComment>(`/comments/${encodeURIComponent(commentId)}`, { method: 'PUT', body: { content }, accessToken })
  },

  /** DELETE /comments/{id} → 200 · 403 si no es el autor. Queda como "eliminado" si tenía respuestas. */
  deleteComment(commentId: string, accessToken: string): Promise<{ message: string }> {
    return request<{ message: string }>(`/comments/${encodeURIComponent(commentId)}`, { method: 'DELETE', accessToken })
  },
}

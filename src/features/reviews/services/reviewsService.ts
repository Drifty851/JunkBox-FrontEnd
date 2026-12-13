import type { ReviewSnippet } from '../models/snippet'
import { ApiError } from '../../../shared/api/httpClient'
import { authService } from '../../auth/services/authService'
import { reviewsApi } from '../infrastructure/reviewsApi'
import type { Rating, Review, ReviewPage, ReviewTargetType } from '../models/review.types'

const call = <T>(request: (token: string) => Promise<T>) => authService.withAccessToken(request)

/** `review_id` del 409 de POST /reviews (la reseña que ya existe), si viene. */
function conflictReviewId(error: ApiError): string | null {
  const body = error.body
  if (typeof body === 'object' && body !== null && 'review_id' in body) {
    const value = (body as { review_id: unknown }).review_id
    if (typeof value === 'string' && value !== '') return value
  }
  return null
}

/** Casos de uso de reseñas y calificaciones (backend commit 6d77d4d, implementacion.md §6). */
export const reviewsService = {
  /** Una reseña por su id (GET /reviews/{id}). */
  get(id: string, signal?: AbortSignal): Promise<Review> {
    return call((token) => reviewsApi.getReview(id, token, signal))
  },

  /** Reseñas más recientes de un objetivo (GET /reviews). */
  listForTarget(type: ReviewTargetType, id: string, limit: number, signal?: AbortSignal): Promise<ReviewPage> {
    return call((token) => reviewsApi.listReviews({ type, id, limit }, token, signal))
  },

  /** Mi calificación del objetivo, o null si no he votado (GET /ratings/my → 404). */
  async getMyRating(type: ReviewTargetType, id: string, signal?: AbortSignal): Promise<Rating | null> {
    try {
      return await call((token) => reviewsApi.getMyRating(type, id, token, signal))
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) return null
      throw error
    }
  },

  /** Mi reseña del objetivo, o null si no tengo (GET /reviews/my → 404, REV-02). */
  async findMyReview(type: ReviewTargetType, id: string, signal?: AbortSignal): Promise<Review | null> {
    try {
      return await call((token) => reviewsApi.getMyReview(type, id, token, signal))
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) return null
      throw error
    }
  },

  /** Califica (o cambia la calificación): POST /ratings hace upsert. */
  rate(type: ReviewTargetType, id: string, score: number): Promise<Rating> {
    return call((token) => reviewsApi.rate({ target_type: type, target_id: id, score }, token))
  },

  deleteRating(ratingId: string): Promise<{ message: string }> {
    return call((token) => reviewsApi.deleteRating(ratingId, token))
  },

  /**
   * Publica o actualiza mi reseña. Con `existingId` hace PUT; si no, POST y, si el backend
   * responde 409 (ya había una), hace PUT sobre el `review_id` que trae el 409 (REV-02) o, si no
   * lo trae, sobre la que devuelva GET /reviews/my.
   */
  /**
   * Crea o reemplaza mi reseña. `snippet` (REV-03, solo canciones): el PUT reemplaza todo, así que
   * al editar se vuelve a enviar; sin él, el backend quita el fragmento.
   */
  async saveReview(
    type: ReviewTargetType,
    id: string,
    content: string,
    existingId: string | null,
    snippet: ReviewSnippet | null = null,
  ): Promise<Review> {
    const fragment = snippet && type === 'song' ? { snippet_start_ms: snippet.startMs, snippet_duration_ms: snippet.durationMs } : {}
    if (existingId) return call((token) => reviewsApi.updateReview(existingId, { content, ...fragment }, token))
    try {
      return await call((token) => reviewsApi.createReview({ target_type: type, target_id: id, content, ...fragment }, token))
    } catch (error) {
      if (!(error instanceof ApiError && error.status === 409)) throw error
      const reviewId = conflictReviewId(error) ?? (await reviewsService.findMyReview(type, id))?.id
      if (!reviewId) throw error
      return call((token) => reviewsApi.updateReview(reviewId, { content, ...fragment }, token))
    }
  },

  deleteReview(reviewId: string): Promise<{ message: string }> {
    return call((token) => reviewsApi.deleteReview(reviewId, token))
  },
}

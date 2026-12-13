import type { Review } from './review.types'

/**
 * Fragmento de la reseña (REV-03, backend fa89be4): el tramo de la canción que eligió el autor
 * ("Elige tus 30 segundos"). Reglas del backend: solo canciones, de 5 a 30 s, dentro de la canción.
 */
export interface ReviewSnippet {
  startMs: number
  durationMs: number
}

export const SNIPPET_MIN_MS = 5000
export const SNIPPET_MAX_MS = 30000

/** Fragmento de una reseña, o null si no tiene. */
export function snippetOf(review: Pick<Review, 'snippet_start_ms' | 'snippet_duration_ms'>): ReviewSnippet | null {
  const { snippet_start_ms: startMs, snippet_duration_ms: durationMs } = review
  if (startMs == null || durationMs == null) return null
  return { startMs, durationMs }
}

/** Se puede elegir un fragmento: la canción dura al menos 5 s y se conoce su duración. */
export const canPickSnippet = (trackMs: number | null): trackMs is number => trackMs !== null && trackMs >= SNIPPET_MIN_MS

/** Selección inicial: los primeros 30 s (o la canción entera si dura menos). */
export function defaultSnippet(trackMs: number): ReviewSnippet {
  return { startMs: 0, durationMs: Math.min(SNIPPET_MAX_MS, trackMs) }
}

/** Ajusta un fragmento a las reglas del backend dentro de una canción de `trackMs`. */
export function clampSnippet(snippet: ReviewSnippet, trackMs: number): ReviewSnippet {
  const durationMs = Math.round(Math.min(Math.max(snippet.durationMs, SNIPPET_MIN_MS), SNIPPET_MAX_MS, trackMs))
  const startMs = Math.round(Math.min(Math.max(snippet.startMs, 0), trackMs - durationMs))
  return { startMs, durationMs }
}

/** "30 s" para la etiqueta central (Figma). */
export const snippetSecondsLabel = (durationMs: number): string => `${Math.round(durationMs / 1000)} s`

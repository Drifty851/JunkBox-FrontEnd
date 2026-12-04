/** Calificación con un decimal y coma, como en Figma ("4,6"). */
export function formatRating(value: number): string {
  return value.toLocaleString('es-ES', { minimumFractionDigits: 1, maximumFractionDigits: 1 })
}

/** Número de valoraciones con separador de miles ("1.284"). */
export function formatCount(value: number): string {
  return value.toLocaleString('es-ES', { useGrouping: 'always' })
}

/**
 * Estrella de las filas de listas ("★ 4,6", glifo de Figma · MusicRow.rating) o null si el elemento
 * no tiene calificaciones. Acepta cualquier resumen con `average` (Buscador y Fichas).
 */
export function ratingStars(ratings: { average: number | null } | null | undefined): string | null {
  return ratings && ratings.average !== null ? `★ ${formatRating(ratings.average)}` : null
}

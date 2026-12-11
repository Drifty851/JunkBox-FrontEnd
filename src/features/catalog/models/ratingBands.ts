import type { RatingKey } from '../../music/models/catalog.types'

/** Una barra de "La comunidad opina": estrellas enteras, votos y porcentaje (0-100, redondeado). */
export interface RatingBand {
  stars: 1 | 2 | 3 | 4 | 5
  votes: number
  percent: number
}

const STARS: readonly RatingBand['stars'][] = [5, 4, 3, 2, 1]

/**
 * Agrupa las 10 medias estrellas del backend (RATE-01) en las 5 barras de Figma, hacia abajo
 * (decisión del propietario, 2026-12-10): 4.5 cuenta en la barra de 4, 3.5 en la de 3… y 0.5,
 * que no tiene estrella entera debajo, en la de 1. Porcentaje sobre `count`; con 0 votos, todo 0.
 */
export function ratingBands(distribution: Record<RatingKey, number>, count: number): RatingBand[] {
  const votes = new Map<number, number>(STARS.map((stars) => [stars, 0]))
  for (const [key, value] of Object.entries(distribution)) {
    const stars = Math.max(1, Math.floor(Number(key)))
    votes.set(stars, (votes.get(stars) ?? 0) + value)
  }
  return STARS.map((stars) => {
    const n = votes.get(stars) ?? 0
    return { stars, votes: n, percent: count > 0 ? Math.round((n / count) * 100) : 0 }
  })
}

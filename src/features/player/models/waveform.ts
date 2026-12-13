/**
 * Barras del Waveform (AudioSnippetPicker y SnippetPlayer de Figma). Ni Spotify ni Deezer dan la onda
 * real de una canción (decisión del propietario, 2026-12-12): las barras son decorativas, pero cada
 * canción tiene siempre el mismo dibujo, calculado a partir de su ID de Spotify. Una "barra" de la
 * canción equivale a `WAVE_STEP_MS`; cada vista toma las que le tocan según el tiempo.
 */

/** Alturas de las barras de Figma (px). */
const HEIGHTS = [8, 16, 22, 26, 28, 32] as const

export const WAVE_STEP_MS = 750

/** Semilla estable de una canción (FNV-1a de 32 bits). */
function seedOf(spotifyId: string): number {
  let hash = 0x811c9dc5
  for (let index = 0; index < spotifyId.length; index += 1) {
    hash ^= spotifyId.charCodeAt(index)
    hash = Math.imul(hash, 0x01000193)
  }
  return hash >>> 0
}

/** Altura (px) de la barra que corresponde al instante `ms` de la canción. */
export function waveHeightAt(spotifyId: string, ms: number): number {
  let value = (seedOf(spotifyId) + Math.floor(Math.max(0, ms) / WAVE_STEP_MS) * 0x9e3779b1) >>> 0
  value = Math.imul(value ^ (value >>> 16), 0x85ebca6b) >>> 0
  value = Math.imul(value ^ (value >>> 13), 0xc2b2ae35) >>> 0
  value = (value ^ (value >>> 16)) >>> 0
  return HEIGHTS[value % HEIGHTS.length]
}

/** `count` barras repartidas entre `fromMs` y `toMs`. */
export function waveBars(spotifyId: string, fromMs: number, toMs: number, count: number): number[] {
  const span = Math.max(0, toMs - fromMs)
  return Array.from({ length: count }, (_, index) => waveHeightAt(spotifyId, fromMs + (span * index) / count))
}

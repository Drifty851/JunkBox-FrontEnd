/**
 * Seguimiento del fragmento de una reseña mientras suena (REV-03, 2026-12-15). Decide, con cada
 * lectura del motor, si hay que esperar, mover la canción al inicio del tramo, mostrar el avance o
 * terminar; entre lecturas calcula el avance con el reloj para que las barras se iluminen parejo.
 *
 * Por qué existe:
 *  - En el celular (Spotify Connect, sobre todo iPhone) la app ignora a veces la posición de
 *    "reproducir" y empieza la canción desde 0:00: las barras nunca se iluminaban. Si suena lejos del
 *    tramo, se pide mover la canción al inicio (hasta 2 veces).
 *  - Las primeras lecturas pueden traer la posición de la canción anterior: hasta que suena dentro
 *    del tramo no se termina ni se ilumina nada.
 *  - El SDK de escritorio no siempre adelanta la posición entre sus eventos y Connect se lee cada
 *    segundo: las barras se quedaban vacías y de repente se llenaban 2 o 3. Ahora la posición se
 *    toma como ancla y el avance se cuenta con el reloj hasta la siguiente lectura que cambie.
 */

/** Lectura del motor (posición en la canción). */
export interface SnippetReading {
  paused: boolean
  positionMs: number
}

export type SnippetStep =
  | { kind: 'wait' }
  | { kind: 'seek'; positionMs: number }
  | { kind: 'progress'; progressMs: number; playing: boolean }
  | { kind: 'finish' }

export interface SnippetTracker {
  /** Procesa una lectura del motor. */
  read: (reading: SnippetReading) => SnippetStep
  /** Avance calculado ahora (null si todavía no suena dentro del tramo o está en pausa). */
  progress: () => number | null
}

/** Margen alrededor del inicio del tramo para dar por hecho que Spotify ya saltó ahí. */
const ARRIVAL_MS = 2500
/** Sonando fuera del tramo durante este tiempo: se mueve la canción al inicio del tramo. */
const SEEK_AFTER_MS = 600
const MAX_SEEKS = 2
/** Una lectura que difiere más que esto de lo calculado se toma tal cual (alguien movió la canción). */
const RESYNC_MS = 1500
/** Margen al final: el fragmento termina un poco antes para no oír lo que sigue. */
export const SNIPPET_END_MARGIN_MS = 150

export function createSnippetTracker(
  { startMs, durationMs, preview }: { startMs: number; durationMs: number; preview: boolean },
  now: () => number = Date.now,
): SnippetTracker {
  // La vista previa de Deezer empieza en 0 y no necesita llegar al tramo.
  const origin = preview ? 0 : startMs
  const since = now()
  let arrived = false
  let seeks = 0
  let lastSeekAt = 0
  /** Última posición leída del motor y cuándo se tomó como ancla. */
  let anchor: { positionMs: number; at: number; paused: boolean } | null = null
  let lastReadMs: number | null = null
  let shown = 0
  let started = false

  const clamp = (value: number) => Math.min(durationMs, Math.max(0, value))

  function computed(at: number): number {
    if (!anchor) return 0
    return clamp(anchor.positionMs - origin + (anchor.paused ? 0 : at - anchor.at))
  }

  function read({ paused, positionMs }: SnippetReading): SnippetStep {
    const at = now()
    if (!arrived) {
      const near = preview || (positionMs >= startMs - ARRIVAL_MS && positionMs <= startMs + ARRIVAL_MS * 2)
      if (paused) return { kind: 'wait' }
      if (!near) {
        // Suena, pero lejos del tramo (empezó en 0:00): se mueve al inicio del tramo.
        const waited = at - Math.max(since, lastSeekAt)
        if (seeks < MAX_SEEKS && waited >= SEEK_AFTER_MS) {
          seeks += 1
          lastSeekAt = at
          return { kind: 'seek', positionMs: startMs }
        }
        return { kind: 'wait' }
      }
      arrived = true
    }
    if (!paused) started = true
    // Se pausó desde fuera (la vista previa terminó o se pausó en la app de Spotify).
    else if (started) return { kind: 'finish' }
    // Ancla nueva solo si la posición cambió o cambió la pausa: si el motor repite la misma posición
    // mientras suena (SDK entre eventos), se sigue contando con el reloj.
    if (anchor === null || positionMs !== lastReadMs || paused !== anchor.paused) {
      const candidate = clamp(positionMs - origin)
      const expected = computed(at)
      // Connect llega con retraso: si la lectura queda un poco atrás de lo calculado, no se retrocede.
      anchor =
        anchor && !paused && candidate < expected && expected - candidate < RESYNC_MS
          ? { positionMs: expected + origin, at, paused }
          : { positionMs, at, paused }
    }
    lastReadMs = positionMs
    const progressMs = computed(at)
    shown = Math.max(shown, progressMs)
    if (shown >= durationMs - SNIPPET_END_MARGIN_MS) return { kind: 'finish' }
    return { kind: 'progress', progressMs: shown, playing: !paused }
  }

  function progress(): number | null {
    if (!arrived || !anchor || anchor.paused) return null
    shown = Math.max(shown, computed(now()))
    return shown
  }

  return { read, progress }
}

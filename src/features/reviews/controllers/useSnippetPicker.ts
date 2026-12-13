import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { usePlayer } from '../../player/controllers/playerContext'
import { clampSnippet, defaultSnippet, SNIPPET_MAX_MS, SNIPPET_MIN_MS, type ReviewSnippet } from '../models/snippet'

/** Clave del selector en el reproductor (un solo selector por pantalla). */
export const PICKER_PLAY_KEY = 'snippet-picker'

/** Parte del ancho visible que ocupan 30 s (Figma: la selección va del 22 % al 77 %). */
const MAX_SELECTION_SHARE = 0.55

type DragKind = 'start' | 'end' | 'move'

interface Drag {
  kind: DragKind
  pointerX: number
  from: ReviewSnippet
}

export interface SnippetPicker {
  /** Lo que se ve: el fragmento elegido o, sin elegir, los primeros 30 s. */
  selection: ReviewSnippet
  /** El usuario ya eligió (se publica con la reseña). */
  chosen: boolean
  /** Milisegundos por píxel de la tira de barras. */
  msPerPx: number
  /** Ancho total de la tira (toda la canción). */
  stripWidth: number
  /** Contenedor visible (se desplaza a lo largo de la canción). */
  attachViewport: (element: HTMLDivElement | null) => void
  /** Al tocar el tramo o un borde: el elemento dice qué se arrastra en `data-drag` (start, end o move). */
  startDrag: (event: PointerEvent<HTMLElement>) => void
  onDragMove: (event: PointerEvent<HTMLElement>) => void
  endDrag: (event: PointerEvent<HTMLElement>) => void
  /** Flechas en los bordes: 1 s (5 s con Mayús). */
  onHandleKey: (kind: 'start' | 'end') => (event: KeyboardEvent<HTMLElement>) => void
  togglePlay: () => void
  playing: boolean
  /** Parte sonada del fragmento (0–1). */
  progress: number
  /** Suena la vista previa de Deezer, no el tramo exacto. */
  preview: boolean
  error: string | null
  clear: () => void
}

/**
 * Selector del fragmento (AudioSnippetPicker de Figma, REV-03, decisiones del propietario del
 * 2026-12-12): dos bordes que se arrastran, de 5 a 30 s, como el de Instagram; la tira de barras es
 * toda la canción y se desplaza a los lados; el tramo se escucha de fondo con el reproductor.
 */
export function useSnippetPicker(
  spotifyId: string,
  trackMs: number,
  value: ReviewSnippet | null,
  onChange: (snippet: ReviewSnippet | null) => void,
): SnippetPicker {
  const player = usePlayer()
  const [viewport, setViewport] = useState<HTMLDivElement | null>(null)
  const [width, setWidth] = useState(0)
  const drag = useRef<Drag | null>(null)
  /** El mismo contenedor, para desplazarlo desde un efecto. */
  const viewportElement = useRef<HTMLDivElement | null>(null)
  const selection = value ?? defaultSnippet(trackMs)

  useEffect(() => {
    if (!viewport) return
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width))
    observer.observe(viewport)
    return () => observer.disconnect()
  }, [viewport])

  // 30 s ocupan el 55 % de lo visible; las canciones cortas llenan el ancho.
  const visibleMs = Math.min(trackMs, SNIPPET_MAX_MS / MAX_SELECTION_SHARE)
  const msPerPx = width > 0 ? visibleMs / width : 1
  const stripWidth = width > 0 ? Math.max(width, trackMs / msPerPx) : 0

  // Al abrir con un fragmento guardado, se lleva a la vista.
  const scrolled = useRef(false)
  useEffect(() => {
    const element = viewportElement.current
    if (!element || width === 0 || scrolled.current) return
    scrolled.current = true
    element.scrollLeft = Math.max(0, selection.startMs / msPerPx - width * 0.2)
  }, [width, msPerPx, selection.startMs])

  const snippet = player.state.snippet?.key === PICKER_PLAY_KEY ? player.state.snippet : null
  const { stopSnippet } = player
  // Al salir de la pantalla, el tramo deja de sonar.
  useEffect(() => () => stopSnippet(), [stopSnippet])

  const change = useCallback(
    (next: ReviewSnippet) => {
      if (snippet) stopSnippet()
      onChange(clampSnippet(next, trackMs))
    },
    [snippet, stopSnippet, onChange, trackMs],
  )

  const resize = useCallback(
    (from: ReviewSnippet, kind: DragKind, deltaMs: number): ReviewSnippet => {
    const end = from.startMs + from.durationMs
    if (kind === 'move') return { ...from, startMs: from.startMs + deltaMs }
    if (kind === 'start') {
      const startMs = Math.min(Math.max(from.startMs + deltaMs, end - SNIPPET_MAX_MS, 0), end - SNIPPET_MIN_MS)
      return { startMs, durationMs: end - startMs }
    }
    const newEnd = Math.max(Math.min(end + deltaMs, from.startMs + SNIPPET_MAX_MS, trackMs), from.startMs + SNIPPET_MIN_MS)
    return { startMs: from.startMs, durationMs: newEnd - from.startMs }
    },
    [trackMs],
  )


  const startDrag = useCallback(
    (event: PointerEvent<HTMLElement>) => {
      const kind = event.currentTarget.dataset.drag as DragKind | undefined
      if (kind !== 'start' && kind !== 'end' && kind !== 'move') return
      event.preventDefault()
      event.stopPropagation()
      event.currentTarget.setPointerCapture(event.pointerId)
      drag.current = { kind, pointerX: event.clientX, from: selection }
    },
    [selection],
  )

  const onDragMove = useCallback(
    (event: PointerEvent<HTMLElement>) => {
      const current = drag.current
      if (!current) return
      change(resize(current.from, current.kind, (event.clientX - current.pointerX) * msPerPx))
    },
    [change, msPerPx, resize],
  )

  const endDrag = useCallback((event: PointerEvent<HTMLElement>) => {
    if (!drag.current) return
    drag.current = null
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId)
  }, [])

  return {
    selection,
    chosen: value !== null,
    msPerPx,
    stripWidth,
    attachViewport: (element) => {
      viewportElement.current = element
      setViewport(element)
    },
    startDrag,
    onDragMove,
    endDrag,
    onHandleKey: (kind) => (event) => {
      const step = event.shiftKey ? 5000 : 1000
      const delta = event.key === 'ArrowLeft' || event.key === 'ArrowDown' ? -step : event.key === 'ArrowRight' || event.key === 'ArrowUp' ? step : 0
      if (delta === 0) return
      event.preventDefault()
      change(resize(selection, kind, delta))
    },
    togglePlay: () => {
      // Escuchar también cuenta como elegir: queda el tramo que suena.
      if (!value) onChange(selection)
      player.playSnippet({ key: PICKER_PLAY_KEY, spotifyId, startMs: selection.startMs, durationMs: selection.durationMs })
    },
    playing: snippet !== null && snippet.status !== 'error',
    progress: snippet && snippet.status !== 'error' && snippet.durationMs > 0 ? snippet.progressMs / snippet.durationMs : 0,
    preview: snippet?.preview === true && snippet.status !== 'error',
    error: snippet?.status === 'error' ? (snippet.message ?? null) : null,
    clear: () => {
      if (snippet) stopSnippet()
      onChange(null)
    },
  }
}

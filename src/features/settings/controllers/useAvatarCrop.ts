import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import {
  centeredView,
  clampView,
  cropFromView,
  zoomView,
  type AvatarCrop,
  type CropView,
  type ImageSize,
} from '../models/avatarCrop'

/** Imagen elegida ya cargada: su URL local y su tamaño natural. */
interface LoadedImage extends ImageSize {
  url: string
}

type LoadState = { status: 'loading' } | { status: 'ready'; image: LoadedImage } | { status: 'error' }

/** Distancia entre los dos primeros punteros activos. */
function pointerDistance(points: Map<number, { x: number; y: number }>): number {
  const [a, b] = [...points.values()]
  return a && b ? Math.hypot(a.x - b.x, a.y - b.y) : 0
}

/** Desplazamiento con las flechas del teclado, en px de pantalla. */
const KEY_STEP = 10
const ZOOM_STEP = 0.1

/**
 * Editor de recorte de la foto de perfil (USER-06). Carga el archivo en una URL local, permite
 * mover la imagen arrastrando (ratón o dedo) o con las flechas, y ampliarla con el control de zoom,
 * con + y - o pellizcando con dos dedos (2026-12-12). Devuelve el recorte en píxeles de la imagen original. El componente que lo usa se
 * monta con `key` por archivo, así que cada archivo empieza con un estado nuevo.
 */
export function useAvatarCrop(file: File) {
  const [load, setLoad] = useState<LoadState>({ status: 'loading' })
  const [view, setView] = useState<CropView | null>(null)
  const drag = useRef<{ pointerId: number; startX: number; startY: number; from: CropView } | null>(null)
  /** Punteros activos sobre el recuadro (posición actual), para distinguir arrastre y pellizco. */
  const pointers = useRef(new Map<number, { x: number; y: number }>())
  const pinch = useRef<{ distance: number; from: CropView } | null>(null)
  /** Última vista, para empezar un gesto desde ella sin esperar al siguiente render. */
  const viewRef = useRef<CropView | null>(null)
  useLayoutEffect(() => {
    viewRef.current = view
  }, [view])

  useEffect(() => {
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      // naturalWidth/Height ya vienen con la orientación EXIF aplicada, igual que el servidor.
      const image = { url, width: img.naturalWidth, height: img.naturalHeight }
      setLoad({ status: 'ready', image })
      setView(centeredView(image))
    }
    img.onerror = () => setLoad({ status: 'error' })
    img.src = url
    return () => {
      img.onload = null
      img.onerror = null
      URL.revokeObjectURL(url)
    }
  }, [file])

  const image = load.status === 'ready' ? load.image : null

  function update(next: (current: CropView, image: ImageSize) => CropView) {
    if (!image) return
    setView((current) => (current ? next(current, image) : current))
  }

  return {
    status: load.status,
    image,
    view,
    /** Recorte actual, o null mientras la imagen carga. */
    crop: (): AvatarCrop | null => (image && view ? cropFromView(view, image) : null),
    setZoom: (zoom: number) => update((current, img) => zoomView(current, zoom, img)),
    onPointerDown: (event: PointerEvent<HTMLDivElement>) => {
      const current = viewRef.current
      if (!current) return
      event.currentTarget.setPointerCapture(event.pointerId)
      pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY })
      if (pointers.current.size === 2) {
        // Segundo dedo: deja de arrastrar y empieza el pellizco.
        drag.current = null
        pinch.current = { distance: pointerDistance(pointers.current), from: current }
      } else if (pointers.current.size === 1) {
        drag.current = { pointerId: event.pointerId, startX: event.clientX, startY: event.clientY, from: current }
      }
    },
    onPointerMove: (event: PointerEvent<HTMLDivElement>) => {
      if (!pointers.current.has(event.pointerId) || !image) return
      pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY })
      const zooming = pinch.current
      if (zooming && pointers.current.size === 2) {
        const ratio = pointerDistance(pointers.current) / Math.max(1, zooming.distance)
        setView(zoomView(zooming.from, zooming.from.zoom * ratio, image))
        return
      }
      const active = drag.current
      if (!active || active.pointerId !== event.pointerId) return
      const dx = event.clientX - active.startX
      const dy = event.clientY - active.startY
      setView(clampView({ ...active.from, offsetX: active.from.offsetX + dx, offsetY: active.from.offsetY + dy }, image))
    },
    onPointerUp: (event: PointerEvent<HTMLDivElement>) => {
      pointers.current.delete(event.pointerId)
      if (drag.current?.pointerId === event.pointerId) drag.current = null
      if (pinch.current && pointers.current.size < 2) {
        pinch.current = null
        // Queda un dedo: sigue arrastrando desde donde quedó el zoom.
        const [rest] = pointers.current.entries()
        const current = viewRef.current
        if (rest && current) drag.current = { pointerId: rest[0], startX: rest[1].x, startY: rest[1].y, from: current }
      }
    },
    onKeyDown: (event: KeyboardEvent<HTMLDivElement>) => {
      const moves: Record<string, [number, number]> = {
        ArrowLeft: [KEY_STEP, 0],
        ArrowRight: [-KEY_STEP, 0],
        ArrowUp: [0, KEY_STEP],
        ArrowDown: [0, -KEY_STEP],
      }
      const move = moves[event.key]
      if (move) {
        event.preventDefault()
        // Las flechas mueven el encuadre: a la derecha muestra lo que estaba a la derecha.
        update((current, img) => clampView({ ...current, offsetX: current.offsetX + move[0], offsetY: current.offsetY + move[1] }, img))
      } else if (event.key === '+' || event.key === '=') {
        event.preventDefault()
        update((current, img) => zoomView(current, current.zoom + ZOOM_STEP, img))
      } else if (event.key === '-') {
        event.preventDefault()
        update((current, img) => zoomView(current, current.zoom - ZOOM_STEP, img))
      }
    },
  }
}

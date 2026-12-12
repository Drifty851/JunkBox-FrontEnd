import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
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

/** Desplazamiento con las flechas del teclado, en px de pantalla. */
const KEY_STEP = 10
const ZOOM_STEP = 0.1

/**
 * Editor de recorte de la foto de perfil (USER-06). Carga el archivo en una URL local, permite
 * mover la imagen arrastrando (ratón o dedo) o con las flechas, y ampliarla con el control de zoom
 * o con + y -. Devuelve el recorte en píxeles de la imagen original. El componente que lo usa se
 * monta con `key` por archivo, así que cada archivo empieza con un estado nuevo.
 */
export function useAvatarCrop(file: File) {
  const [load, setLoad] = useState<LoadState>({ status: 'loading' })
  const [view, setView] = useState<CropView | null>(null)
  const drag = useRef<{ pointerId: number; startX: number; startY: number; from: CropView } | null>(null)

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
      if (!view) return
      event.currentTarget.setPointerCapture(event.pointerId)
      drag.current = { pointerId: event.pointerId, startX: event.clientX, startY: event.clientY, from: view }
    },
    onPointerMove: (event: PointerEvent<HTMLDivElement>) => {
      const active = drag.current
      if (!active || active.pointerId !== event.pointerId || !image) return
      const dx = event.clientX - active.startX
      const dy = event.clientY - active.startY
      setView(clampView({ ...active.from, offsetX: active.from.offsetX + dx, offsetY: active.from.offsetY + dy }, image))
    },
    onPointerUp: (event: PointerEvent<HTMLDivElement>) => {
      if (drag.current?.pointerId === event.pointerId) drag.current = null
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

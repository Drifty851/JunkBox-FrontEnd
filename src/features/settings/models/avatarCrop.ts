/**
 * Foto de perfil desde el dispositivo (USER-06, backend 2026-12-12): validación del archivo y
 * cálculo del recorte cuadrado del editor (diseño propio aprobado por el propietario, 2026-12-12;
 * Figma solo dibuja "Cambiar foto").
 *
 * El editor muestra la imagen dentro de un recuadro de CROP_VIEWPORT px; la imagen se puede mover
 * y ampliar, y siempre cubre el recuadro. El recorte se envía en píxeles de la imagen original
 * (`x`, `y`, `size`), que es lo que espera POST /users/me/avatar.
 */

/** Límite del backend: 5 MB. */
export const AVATAR_MAX_BYTES = 5 * 1024 * 1024
const AVATAR_TYPES = ['image/jpeg', 'image/png', 'image/webp']
/** Valor de `accept` del selector de archivos. */
export const AVATAR_ACCEPT = AVATAR_TYPES.join(',')
/** Lado del recuadro del editor, en px de pantalla. */
export const CROP_VIEWPORT = 240
export const CROP_MAX_ZOOM = 4

/** Recorte en píxeles de la imagen original. */
export interface AvatarCrop {
  x: number
  y: number
  size: number
}

/** Tamaño natural de la imagen elegida. */
export interface ImageSize {
  width: number
  height: number
}

/** Estado del editor: zoom (1 = la imagen justo cubre el recuadro) y posición de su esquina. */
export interface CropView {
  zoom: number
  offsetX: number
  offsetY: number
}

/**
 * Comprueba tipo y tamaño antes de subir. Un archivo sin tipo (algunos sistemas no lo informan)
 * se deja pasar: el backend revisa el contenido real y responde 400 si no es una imagen válida.
 */
export function validateAvatarFile(file: File): string | undefined {
  if (file.type !== '' && !AVATAR_TYPES.includes(file.type)) return 'Formato de imagen no admitido; usa JPEG, PNG o WebP.'
  if (file.size > AVATAR_MAX_BYTES) return 'La imagen no puede superar 5 MB.'
  return undefined
}

/** Escala (px de pantalla por px de imagen) con la que la imagen cubre el recuadro. */
function coverScale(image: ImageSize): number {
  return CROP_VIEWPORT / Math.min(image.width, image.height)
}

export function displayScale(view: CropView, image: ImageSize): number {
  return coverScale(image) * view.zoom
}

/** Mantiene el zoom en su rango y la imagen cubriendo todo el recuadro. */
export function clampView(view: CropView, image: ImageSize): CropView {
  const zoom = Math.min(CROP_MAX_ZOOM, Math.max(1, view.zoom))
  const scale = coverScale(image) * zoom
  const minX = CROP_VIEWPORT - image.width * scale
  const minY = CROP_VIEWPORT - image.height * scale
  return {
    zoom,
    offsetX: Math.min(0, Math.max(minX, view.offsetX)),
    offsetY: Math.min(0, Math.max(minY, view.offsetY)),
  }
}

/** Vista inicial: sin zoom y centrada (equivale al cuadrado central que usa el servidor). */
export function centeredView(image: ImageSize): CropView {
  const scale = coverScale(image)
  return { zoom: 1, offsetX: (CROP_VIEWPORT - image.width * scale) / 2, offsetY: (CROP_VIEWPORT - image.height * scale) / 2 }
}

/** Cambia el zoom conservando el punto que está en el centro del recuadro. */
export function zoomView(view: CropView, nextZoom: number, image: ImageSize): CropView {
  const scale = displayScale(view, image)
  const centerX = (CROP_VIEWPORT / 2 - view.offsetX) / scale
  const centerY = (CROP_VIEWPORT / 2 - view.offsetY) / scale
  const zoom = Math.min(CROP_MAX_ZOOM, Math.max(1, nextZoom))
  const next = coverScale(image) * zoom
  return clampView({ zoom, offsetX: CROP_VIEWPORT / 2 - centerX * next, offsetY: CROP_VIEWPORT / 2 - centerY * next }, image)
}

/** Recorte en píxeles enteros de la imagen original, siempre dentro de sus bordes. */
export function cropFromView(view: CropView, image: ImageSize): AvatarCrop {
  const scale = displayScale(view, image)
  const size = Math.max(1, Math.min(image.width, image.height, Math.round(CROP_VIEWPORT / scale)))
  const x = Math.min(image.width - size, Math.max(0, Math.round(-view.offsetX / scale)))
  const y = Math.min(image.height - size, Math.max(0, Math.round(-view.offsetY / scale)))
  return { x, y, size }
}

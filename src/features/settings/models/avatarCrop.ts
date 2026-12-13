/**
 * Foto de perfil desde el dispositivo (USER-06, backend 2026-12-12): validación del archivo y
 * cálculo del recorte cuadrado del editor (diseño propio aprobado por el propietario, 2026-12-12;
 * Figma solo dibuja "Cambiar foto").
 *
 * El editor muestra la imagen dentro de un recuadro de CROP_VIEWPORT px con un círculo centrado de
 * CROP_CIRCLE px (decisión del propietario, 2026-12-12: con margen alrededor la imagen se ve más
 * alejada). La imagen se puede mover y ampliar y siempre cubre el círculo; lo que queda fuera se
 * oscurece. El recorte es el cuadrado del círculo, en píxeles de la imagen original (`x`, `y`,
 * `size`), que es lo que espera POST /users/me/avatar.
 */

/** Límite del backend: 5 MB. */
export const AVATAR_MAX_BYTES = 5 * 1024 * 1024
const AVATAR_TYPES = ['image/jpeg', 'image/png', 'image/webp']
/** Valor de `accept` del selector de archivos. */
export const AVATAR_ACCEPT = AVATAR_TYPES.join(',')
/** Lado del recuadro del editor, en px de pantalla. */
export const CROP_VIEWPORT = 240
/** Diámetro del círculo del avatar dentro del recuadro. */
export const CROP_CIRCLE = 180
/** Margen entre el recuadro y el círculo, a cada lado. */
const CROP_MARGIN = (CROP_VIEWPORT - CROP_CIRCLE) / 2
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
/**
 * Fotos de cámara (2026-12-12): en Android y iPhone suelen pasar de 5 MB o de 40 MP. Se aceptan
 * hasta 40 MB y, antes de subirlas, se reducen en el navegador a 2048 px de lado mayor
 * (`planAvatarShrink`). Más de 40 MB se rechaza para no agotar la memoria del teléfono.
 */
export const AVATAR_PICK_MAX_BYTES = 40 * 1024 * 1024
/** Lado mayor de la imagen que se sube cuando hay que reducirla. */
export const AVATAR_MAX_SIDE = 2048

export function validateAvatarFile(file: File): string | undefined {
  if (/heic|heif/i.test(file.type) || /\.(heic|heif)$/i.test(file.name)) {
    return 'Formato HEIC no admitido. Elige una foto JPEG o, en la cámara del teléfono, usa el formato "Más compatible".'
  }
  if (file.type !== '' && !AVATAR_TYPES.includes(file.type)) return 'Formato de imagen no admitido; usa JPEG, PNG o WebP.'
  if (file.size > AVATAR_PICK_MAX_BYTES) return 'La imagen no puede superar 40 MB.'
  return undefined
}

/**
 * Factor con el que se reduce la imagen antes de subirla, o null si se sube tal cual: hasta
 * 2048 px de lado mayor. Una imagen ya pequeña pero de más de 5 MB (PNG pesado) se vuelve a
 * codificar como JPEG con factor 1.
 */
export function avatarShrinkFactor(image: ImageSize, bytes: number): number | null {
  const factor = Math.min(1, AVATAR_MAX_SIDE / Math.max(image.width, image.height))
  return factor < 1 || bytes > AVATAR_MAX_BYTES ? factor : null
}

/** Lleva el recorte a la imagen reducida (`size` de la imagen nueva), dentro de sus bordes. */
export function scaleCrop(crop: AvatarCrop, factor: number, image: ImageSize): AvatarCrop {
  const size = Math.max(1, Math.min(image.width, image.height, Math.round(crop.size * factor)))
  return {
    size,
    x: Math.max(0, Math.min(image.width - size, Math.round(crop.x * factor))),
    y: Math.max(0, Math.min(image.height - size, Math.round(crop.y * factor))),
  }
}

/** Escala (px de pantalla por px de imagen) con la que la imagen cubre el círculo. */
function coverScale(image: ImageSize): number {
  return CROP_CIRCLE / Math.min(image.width, image.height)
}

export function displayScale(view: CropView, image: ImageSize): number {
  return coverScale(image) * view.zoom
}

/** Mantiene el zoom en su rango y la imagen cubriendo todo el círculo. */
export function clampView(view: CropView, image: ImageSize): CropView {
  const zoom = Math.min(CROP_MAX_ZOOM, Math.max(1, view.zoom))
  const scale = coverScale(image) * zoom
  const minX = CROP_MARGIN + CROP_CIRCLE - image.width * scale
  const minY = CROP_MARGIN + CROP_CIRCLE - image.height * scale
  return {
    zoom,
    offsetX: Math.min(CROP_MARGIN, Math.max(minX, view.offsetX)),
    offsetY: Math.min(CROP_MARGIN, Math.max(minY, view.offsetY)),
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

/** Recorte (el cuadrado del círculo) en píxeles enteros de la imagen original, dentro de sus bordes. */
export function cropFromView(view: CropView, image: ImageSize): AvatarCrop {
  const scale = displayScale(view, image)
  const size = Math.max(1, Math.min(image.width, image.height, Math.round(CROP_CIRCLE / scale)))
  const x = Math.min(image.width - size, Math.max(0, Math.round((CROP_MARGIN - view.offsetX) / scale)))
  const y = Math.min(image.height - size, Math.max(0, Math.round((CROP_MARGIN - view.offsetY) / scale)))
  return { x, y, size }
}

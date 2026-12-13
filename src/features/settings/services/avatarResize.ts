import { AVATAR_MAX_BYTES, avatarShrinkFactor, scaleCrop, type AvatarCrop, type ImageSize } from '../models/avatarCrop'

/** Error al preparar la imagen en el navegador; su mensaje ya es para el usuario. */
export class AvatarImageError extends Error {}

/** Calidad JPEG de la imagen reducida. */
const JPEG_QUALITY = 0.9

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      URL.revokeObjectURL(url)
      resolve(img)
    }
    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new AvatarImageError('No se pudo leer la imagen.'))
    }
    img.src = url
  })
}

/**
 * Fotos de cámara grandes (2026-12-12): si la imagen pasa de 2048 px de lado mayor o de 5 MB, la
 * reduce en el navegador a JPEG de 2048 px y ajusta el recorte en la misma proporción. `drawImage`
 * ya aplica la orientación EXIF y el JPEG nuevo no lleva metadatos, así que el servidor recibe la
 * imagen derecha. Si no hace falta reducirla, devuelve el archivo y el recorte sin cambios.
 */
export async function shrinkAvatar(file: File, crop: AvatarCrop | null): Promise<{ file: File; crop: AvatarCrop | null }> {
  const img = await loadImage(file)
  const original: ImageSize = { width: img.naturalWidth, height: img.naturalHeight }
  const factor = avatarShrinkFactor(original, file.size)
  if (factor === null) return { file, crop }

  const size: ImageSize = { width: Math.max(1, Math.round(original.width * factor)), height: Math.max(1, Math.round(original.height * factor)) }
  const canvas = document.createElement('canvas')
  canvas.width = size.width
  canvas.height = size.height
  const context = canvas.getContext('2d')
  if (!context) throw new AvatarImageError('No se pudo preparar la imagen.')
  // JPEG no tiene transparencia: fondo blanco para los PNG con zonas transparentes.
  context.fillStyle = '#ffffff'
  context.fillRect(0, 0, size.width, size.height)
  context.drawImage(img, 0, 0, size.width, size.height)
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', JPEG_QUALITY))
  if (!blob) throw new AvatarImageError('No se pudo preparar la imagen.')
  if (blob.size > AVATAR_MAX_BYTES) throw new AvatarImageError('La imagen no puede superar 5 MB.')
  const name = file.name.replace(/\.[^.]+$/, '') + '.jpg'
  return { file: new File([blob], name, { type: 'image/jpeg' }), crop: crop ? scaleCrop(crop, factor, size) : null }
}

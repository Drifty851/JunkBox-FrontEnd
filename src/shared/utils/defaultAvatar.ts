/**
 * Avatar robot por defecto (DiceBear "bottts", el mismo estilo que los usuarios seed del backend).
 * La semilla es el username: cada cuenta tiene siempre el mismo robot.
 * Decisión del propietario (2026-11-06). Desde USER-03 (2026-12-04) el backend guarda este robot
 * en toda cuenta sin foto, así que aquí solo es el respaldo de `Avatar` cuando la imagen no carga.
 */
const DICEBEAR_BOTTTS_URL = 'https://api.dicebear.com/7.x/bottts/svg'

export function defaultAvatarUrl(seed: string): string {
  return `${DICEBEAR_BOTTTS_URL}?seed=${encodeURIComponent(seed)}`
}

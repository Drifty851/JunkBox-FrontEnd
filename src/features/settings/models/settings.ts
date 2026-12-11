import {
  DISPLAY_NAME_MAX_LENGTH,
  EMAIL_MAX_LENGTH,
  EMAIL_PATTERN,
  RESERVED_USERNAMES,
  USERNAME_PATTERN,
  normalizeEmail,
  normalizeUsername,
  type FieldErrors,
} from '../../auth/models/auth.validation'

/** Ruta de Configuración (menú del avatar). */
export const SETTINGS_PATH = '/configuracion'

/** Secciones de Configuración. "Cuenta y música" no lleva `?seccion=`; las demás sí. */
export type SettingsSectionKey = 'cuenta' | 'privacidad' | 'ayuda'

export function sectionFromParam(value: string | null): SettingsSectionKey {
  return value === 'privacidad' || value === 'ayuda' ? value : 'cuenta'
}

/** Campos de "Información pública" (Figma · ProfileField). Sin "Bio musical" (decisión del propietario). */
export interface ProfileFormValues {
  displayName: string
  username: string
  email: string
}

/**
 * Opciones de "Frecuencia de recomendaciones" (Figma · FrequencyOption). Mismos valores que
 * domain.RecommendationFrequencies del backend (PREF-01).
 */
export type RecommendationFrequency = 'weekly' | 'every_3_days' | 'daily' | 'never'

/**
 * domain.UserPreferences: GET y PATCH /users/me/preferences (PREF-01, commit a28fe2c). Por ahora
 * el backend solo la guarda: todavía no cambia cuándo se generan las recomendaciones.
 */
export interface UserPreferences {
  recommendation_frequency: RecommendationFrequency
}

export const FREQUENCY_OPTIONS: readonly { value: RecommendationFrequency; label: string }[] = [
  { value: 'weekly', label: 'Semanal [Por defecto]' },
  { value: 'every_3_days', label: 'Cada 3 días' },
  { value: 'daily', label: 'Diario' },
  { value: 'never', label: 'Nunca' },
]

export const DEFAULT_FREQUENCY: RecommendationFrequency = 'weekly'

/**
 * dto.UpdateProfileRequest: PATCH /users/me (USER-01, commit 4aa2b18). Un campo ausente no
 * cambia; `avatar_url: null` vuelve al robot por defecto (USER-03). Responde 200 UserProfile.
 */
export interface UpdateProfileRequest {
  display_name?: string
  username?: string
  avatar_url?: string | null
}

/**
 * Mismas reglas que el registro (auth.validation.ts, que replica al backend). El nombre visible
 * puede repetirse entre usuarios (decisión del propietario); el username, no (409 del backend).
 */
export function validateProfile(values: ProfileFormValues): FieldErrors<ProfileFormValues> {
  const errors: FieldErrors<ProfileFormValues> = {}
  const displayName = values.displayName.trim()
  if (displayName === '') {
    errors.displayName = 'Introduce tu nombre público.'
  } else if ([...displayName].length > DISPLAY_NAME_MAX_LENGTH) {
    errors.displayName = `No puede superar ${DISPLAY_NAME_MAX_LENGTH} caracteres.`
  }
  const username = normalizeUsername(values.username)
  if (!USERNAME_PATTERN.test(username)) {
    errors.username = "De 3 a 50 caracteres: letras, números, '_' o '.'."
  } else if (RESERVED_USERNAMES.includes(username)) {
    errors.username = 'Ese nombre de usuario está reservado.'
  }
  const email = normalizeEmail(values.email)
  if (email === '' || email.length > EMAIL_MAX_LENGTH || !EMAIL_PATTERN.test(email)) {
    errors.email = 'Introduce un correo electrónico válido.'
  }
  return errors
}

/**
 * Cambios del formulario respecto al perfil guardado, ya normalizados como el backend (nombre sin
 * espacios a los lados, username en minúsculas). Solo se envía lo que cambió: así un username en
 * su periodo de espera de 30 días no bloquea un cambio de nombre.
 */
export function profileChanges(values: ProfileFormValues, saved: ProfileFormValues): UpdateProfileRequest {
  const changes: UpdateProfileRequest = {}
  const displayName = values.displayName.trim()
  if (displayName !== saved.displayName) changes.display_name = displayName
  const username = normalizeUsername(values.username)
  if (username !== saved.username) changes.username = username
  return changes
}

export interface EmailChangeFormValues {
  email: string
  password: string
}

/** POST /users/me/email: mismo formato de correo que el registro, distinto del actual y con contraseña. */
export function validateEmailChange(values: EmailChangeFormValues, currentEmail: string): FieldErrors<EmailChangeFormValues> {
  const errors: FieldErrors<EmailChangeFormValues> = {}
  const email = normalizeEmail(values.email)
  if (email === '' || email.length > EMAIL_MAX_LENGTH || !EMAIL_PATTERN.test(email)) {
    errors.email = 'Introduce un correo electrónico válido.'
  } else if (email === normalizeEmail(currentEmail)) {
    errors.email = 'Ese ya es tu correo.'
  }
  if (values.password === '') errors.password = 'Introduce tu contraseña.'
  return errors
}

/** Foto de perfil por enlace (USER-01): hasta que exista la subida de archivos (USER-06). */
export const AVATAR_URL_MAX_LENGTH = 2048

/** Misma regla que validateAvatarURL del backend: URL http(s) con host y como máximo 2048 caracteres. */
export function validateAvatarUrl(value: string): string | undefined {
  const url = value.trim()
  if (url === '') return 'Pega el enlace de la imagen.'
  if (url.length > AVATAR_URL_MAX_LENGTH) return `El enlace no puede superar ${AVATAR_URL_MAX_LENGTH} caracteres.`
  let parsed: URL
  try {
    parsed = new URL(url)
  } catch {
    return 'Introduce un enlace válido que empiece con https://'
  }
  if ((parsed.protocol !== 'https:' && parsed.protocol !== 'http:') || parsed.host === '') {
    return 'Introduce un enlace válido que empiece con https://'
  }
  return undefined
}

/**
 * Eliminar la cuenta (decisión del propietario, 2026-12-02): la interfaz está completa, pero el
 * backend aún no tiene DELETE /users/me (USER-05). Mientras sea false no se llama al servidor y al
 * confirmar se avisa que está pendiente. Cuando exista el endpoint, basta con ponerlo en true.
 */
export const ACCOUNT_DELETION_AVAILABLE = false

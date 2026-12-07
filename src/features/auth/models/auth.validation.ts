import { utf8ByteLength } from '../../../shared/utils/byteLength'

/**
 * Validación en el cliente que REPLICA las reglas que ya aplica el backend
 * (internal/core/services/auth_service.go · validateRegister y handlers_auth.go).
 * Solo adelanta los errores que el servidor devolvería con 400. El servidor sigue siendo
 * la fuente de verdad.
 */

export const USERNAME_PATTERN = /^[a-z0-9_.]{3,50}$/
/**
 * Formato de correo exigido por el formulario de registro.
 * Se exige al menos un punto en el dominio y un TLD de 2 o más letras, la misma regla
 * que aplica el backend desde el 2026-11-12 (AUTH-06, `tldPattern`), incluidos los TLD
 * internacionales en punycode (`xn--…`).
 */
export const EMAIL_PATTERN = /^[^\s@]+@([^\s@.]+\.)+([A-Za-z]{2,63}|xn--[A-Za-z0-9-]{1,59})$/
/** Mínimo en caracteres (runas Unicode, igual que `utf8.RuneCountInString` del backend). */
export const PASSWORD_MIN_CHARS = 8
/** Máximo en bytes UTF-8: bcrypt ignora lo que pasa de 72 bytes. */
export const PASSWORD_MAX_BYTES = 72
/**
 * Equivalentes de `unicode.IsLetter`, `unicode.IsDigit` e `IsPunct || IsSymbol`
 * de `validatePassword` (auth_service.go).
 */
const PASSWORD_LETTER = /\p{L}/u
const PASSWORD_DIGIT = /\p{Nd}/u
const PASSWORD_SPECIAL = /[\p{P}\p{S}]/u
export const EMAIL_MAX_LENGTH = 255
export const DISPLAY_NAME_MAX_LENGTH = 100
/**
 * Usernames que chocan con rutas fijas de /users/{id}; el backend los rechaza en el registro y al
 * cambiar el username (USER-01, `reservedUsernames` en auth_service.go).
 */
export const RESERVED_USERNAMES: readonly string[] = ['search', 'suggestions']

export interface LoginFormValues {
  identifier: string
  password: string
}

export interface RegisterFormValues {
  displayName: string
  username: string
  email: string
  password: string
  termsAccepted: boolean
}

export type FieldErrors<TValues> = Partial<Record<keyof TValues, string>>

/** El backend recorta espacios y pasa username y email a minúsculas antes de validar. */
export function normalizeUsername(value: string): string {
  return value.trim().toLowerCase()
}

export function normalizeEmail(value: string): string {
  return value.trim().toLowerCase()
}

/** Comprobación de formato: exige dominio con punto y TLD de 2+ letras. */
function looksLikeEmail(value: string): boolean {
  return EMAIL_PATTERN.test(value)
}

/** POST /auth/login: "identifier y password son requeridos". */
export function validateLogin(values: LoginFormValues): FieldErrors<LoginFormValues> {
  const errors: FieldErrors<LoginFormValues> = {}
  if (values.identifier.trim() === '') errors.identifier = 'Introduce tu correo o tu nombre de usuario.'
  if (values.password === '') errors.password = 'Introduce tu contraseña.'
  return errors
}

/** POST /auth/register: mismas reglas y mismo orden que validateRegister del backend. */
export function validateRegister(values: RegisterFormValues): FieldErrors<RegisterFormValues> {
  const errors: FieldErrors<RegisterFormValues> = {}

  // Nombre visible obligatorio desde USER-01 (2026-12-03): vacío o solo espacios responde 400.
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
  if (email === '' || email.length > EMAIL_MAX_LENGTH || !looksLikeEmail(email)) {
    errors.email = 'Introduce un correo electrónico válido.'
  }

  const passwordError = validatePassword(values.password)
  if (passwordError) errors.password = passwordError

  return errors
}

export interface ForgotPasswordFormValues {
  email: string
}

export interface ResetPasswordFormValues {
  password: string
  /** Solo en el cliente (decisión del propietario): el backend no recibe la confirmación. */
  confirmPassword: string
}

/** POST /auth/password/forgot: el correo, con el mismo formato que en Registro. */
export function validateForgotPassword(values: ForgotPasswordFormValues): FieldErrors<ForgotPasswordFormValues> {
  const errors: FieldErrors<ForgotPasswordFormValues> = {}
  const email = normalizeEmail(values.email)
  if (email === '' || email.length > EMAIL_MAX_LENGTH || !looksLikeEmail(email)) {
    errors.email = 'Introduce un correo electrónico válido.'
  }
  return errors
}

/** POST /auth/password/reset: la regla de contraseña del backend y que la confirmación coincida. */
export function validateResetPassword(values: ResetPasswordFormValues): FieldErrors<ResetPasswordFormValues> {
  const errors: FieldErrors<ResetPasswordFormValues> = {}
  const passwordError = validatePassword(values.password)
  if (passwordError) errors.password = passwordError
  if (values.confirmPassword === '') {
    errors.confirmPassword = 'Repite la nueva contraseña.'
  } else if (values.confirmPassword !== values.password) {
    errors.confirmPassword = 'Las contraseñas no coinciden.'
  }
  return errors
}

/** Mismas comprobaciones y mismo orden que `validatePassword` del backend. */
export interface ChangePasswordFormValues {
  currentPassword: string
  password: string
  /** Solo en el cliente, como en Restablecer contraseña. */
  confirmPassword: string
}

/**
 * POST /auth/password/change (USER-02): la actual no puede ir vacía; la nueva sigue la regla del
 * registro y debe ser distinta de la actual (el backend responde 400 si coinciden).
 */
export function validateChangePassword(values: ChangePasswordFormValues): FieldErrors<ChangePasswordFormValues> {
  const errors: FieldErrors<ChangePasswordFormValues> = validateResetPassword(values)
  if (values.currentPassword === '') {
    errors.currentPassword = 'Introduce tu contraseña actual.'
  } else if (!errors.password && values.password === values.currentPassword) {
    errors.password = 'La nueva contraseña debe ser distinta de la actual.'
  }
  return errors
}

function validatePassword(password: string): string | undefined {
  if ([...password].length < PASSWORD_MIN_CHARS) {
    return `Debe tener al menos ${PASSWORD_MIN_CHARS} caracteres.`
  }
  if (utf8ByteLength(password) > PASSWORD_MAX_BYTES) {
    return `No puede superar ${PASSWORD_MAX_BYTES} bytes. Algunos caracteres ocupan más de un byte.`
  }
  if (
    !PASSWORD_LETTER.test(password) ||
    !PASSWORD_DIGIT.test(password) ||
    !PASSWORD_SPECIAL.test(password)
  ) {
    return 'Debe incluir letras, números y caracteres especiales.'
  }
  return undefined
}

export function hasErrors<TValues>(errors: FieldErrors<TValues>): boolean {
  return Object.values(errors).some(Boolean)
}

import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import { ApiError } from '../../../shared/api/httpClient'
import { useAuth } from '../../auth/controllers/authContext'
import { toUserMessage } from '../../auth/services/errorMessages'
import { authService } from '../../auth/services/authService'
import { spotifyAuthService } from '../../player/services/spotifyAuthService'
import type { UserProfile } from '../../auth/models/auth.types'
import { profileChanges, validateProfile, type ProfileFormValues } from '../models/settings'
import { profileService } from '../services/profileService'

export type PasswordResetState =
  | { status: 'idle' }
  | { status: 'sending' }
  | { status: 'sent'; message: string }
  | { status: 'error'; message: string }

/**
 * Bloqueo de "Cambiar contraseña" tras cada clic, contra pulsaciones accidentales (petición del
 * propietario, 2026-11-13). El backend, además, emite como máximo 3 enlaces por usuario y hora
 * (maxEmailTokensPerHour en account_email_service.go) e ignora los demás sin avisar.
 */
export const PASSWORD_RESET_COOLDOWN_SECONDS = 5

export type ProfileSaveState =
  | { status: 'idle' }
  | { status: 'saving' }
  | { status: 'saved' }
  | { status: 'error'; message: string }

/**
 * 429 de PATCH /users/me: "solo puedes cambiar tu username una vez cada 30 días; podrás volver a
 * cambiarlo a partir de <RFC 3339>". Se muestra con la fecha en español; sin fecha, el del backend.
 */
export function usernameCooldownMessage(error: ApiError): string {
  const match = /\d{4}-\d{2}-\d{2}T[\d:.]+(?:Z|[+-]\d{2}:\d{2})/.exec(error.message)
  const date = match ? new Date(match[0]) : null
  if (!date || Number.isNaN(date.getTime())) return toUserMessage(error)
  const day = date.toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' })
  return `Solo puedes cambiar tu usuario una vez cada 30 días. Podrás cambiarlo de nuevo el ${day}.`
}

function initialValues(user: UserProfile | null): ProfileFormValues {
  return { displayName: user?.display_name ?? '', username: user?.username ?? '', email: user?.email ?? '' }
}

/**
 * Controlador de Configuración.
 *  - Información pública (USER-01): "Guardar cambios" envía con PATCH /users/me solo el nombre y
 *    el username que cambiaron. Los errores de validación solo se muestran en los campos que el
 *    usuario cambió; el 409 (username ocupado) y el 429 (30 días entre cambios) van en "Usuario".
 *    El correo se muestra pero no se edita aquí todavía (necesita confirmación por correo).
 *  - Contraseña: no hay cambio con sesión iniciada (USER-02); "Cambiar contraseña" envía el enlace
 *    de recuperación al correo del usuario (POST /auth/password/forgot), alternativa aprobada.
 */
export function useSettingsController() {
  const { user, logout, updateUser } = useAuth()
  const [values, setValues] = useState<ProfileFormValues>(() => initialValues(user))
  const [save, setSave] = useState<ProfileSaveState>({ status: 'idle' })
  /** Error del servidor en "Usuario" (409 o 429) para el username con el que se intentó guardar. */
  const [usernameServerError, setUsernameServerError] = useState<{ username: string; message: string } | null>(null)
  const [passwordReset, setPasswordReset] = useState<PasswordResetState>({ status: 'idle' })
  /** Segundos que faltan para volver a habilitar "Cambiar contraseña" (0 = habilitado). */
  const [cooldown, setCooldown] = useState(0)
  const timerRef = useRef<number | undefined>(undefined)
  /** Bloqueo inmediato: dos clics en el mismo instante llegan antes de que React actualice el estado. */
  const lockedRef = useRef(false)

  // Al salir de la pantalla se detiene la cuenta atrás.
  useEffect(() => () => window.clearInterval(timerRef.current), [])

  function startCooldown() {
    window.clearInterval(timerRef.current)
    setCooldown(PASSWORD_RESET_COOLDOWN_SECONDS)
    timerRef.current = window.setInterval(() => {
      setCooldown((seconds) => {
        if (seconds <= 1) {
          window.clearInterval(timerRef.current)
          lockedRef.current = false
        }
        return Math.max(0, seconds - 1)
      })
    }, 1000)
  }

  const original = initialValues(user)
  const allErrors = validateProfile(values)
  const fieldErrors: typeof allErrors = {}
  for (const key of Object.keys(allErrors) as (keyof ProfileFormValues)[]) {
    if (values[key] !== original[key]) fieldErrors[key] = allErrors[key]
  }
  if (!fieldErrors.username && usernameServerError && usernameServerError.username === values.username) {
    fieldErrors.username = usernameServerError.message
  }
  const changes = profileChanges(values, original)
  const hasChanges = Object.keys(changes).length > 0
  const canSave =
    user !== null && hasChanges && save.status !== 'saving' && !allErrors.displayName && !allErrors.username && !fieldErrors.username

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const { name, value } = event.target
    setValues((current) => ({ ...current, [name]: value }))
    if (save.status !== 'saving') setSave({ status: 'idle' })
  }

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!canSave) return
    const attemptedUsername = values.username
    setSave({ status: 'saving' })
    try {
      const profile = await profileService.updateProfile(changes)
      updateUser(profile)
      setValues((current) => ({ ...initialValues(profile), email: current.email }))
      setUsernameServerError(null)
      setSave({ status: 'saved' })
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        void logout()
        return
      }
      if (error instanceof ApiError && error.status === 409) {
        setUsernameServerError({ username: attemptedUsername, message: 'Ese nombre de usuario ya está en uso.' })
        setSave({ status: 'idle' })
      } else if (error instanceof ApiError && error.status === 429) {
        setUsernameServerError({ username: attemptedUsername, message: usernameCooldownMessage(error) })
        setSave({ status: 'idle' })
      } else {
        setSave({ status: 'error', message: toUserMessage(error) })
      }
    }
  }

  async function requestPasswordReset() {
    if (!user || lockedRef.current) return
    lockedRef.current = true
    startCooldown()
    setPasswordReset({ status: 'sending' })
    try {
      const message = await authService.forgotPassword(user.email)
      setPasswordReset({ status: 'sent', message })
    } catch (error) {
      setPasswordReset({ status: 'error', message: toUserMessage(error) })
    }
  }

  return {
    user,
    values,
    fieldErrors,
    handleChange,
    canSave,
    saveProfile: (event: FormEvent<HTMLFormElement>) => void saveProfile(event),
    saveState: save,
    passwordReset,
    /** Segundos de bloqueo restantes de "Cambiar contraseña". */
    passwordResetCooldown: cooldown,
    requestPasswordReset,
    /** Cerrar sesión también borra la vinculación con Spotify de este navegador. */
    logout: async () => {
      if (user) spotifyAuthService.unlink(user.id)
      await logout()
    },
  }
}

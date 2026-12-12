import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react'
import { useNavigate } from 'react-router'
import { ApiError } from '../../../shared/api/httpClient'
import { hasErrors, validateLogin, type FieldErrors, type LoginFormValues } from '../models/auth.validation'
import { toLoginErrorMessage } from '../services/errorMessages'
import { useAuth } from './authContext'

const INITIAL_VALUES: LoginFormValues = { identifier: '', password: '' }

/**
 * Controlador de "Iniciar sesión": estado del formulario, validación, envío y errores.
 *
 * AUTH-07 (backend, 2026-12-11): tras demasiados intentos fallidos, POST /auth/login responde
 * 429 "demasiados intentos; inténtalo de nuevo en N minutos" con Retry-After en segundos. Se
 * muestra ese mensaje y el botón queda deshabilitado hasta que se cumple el plazo; durante el
 * bloqueo ni la contraseña correcta pasa, así que no tiene sentido reintentar antes.
 */
export function useLoginController() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [values, setValues] = useState<LoginFormValues>(INITIAL_VALUES)
  const [fieldErrors, setFieldErrors] = useState<FieldErrors<LoginFormValues>>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  /** Instante (ms) en que termina el bloqueo del 429, o null si no hay bloqueo. */
  const [lockedUntil, setLockedUntil] = useState<number | null>(null)

  useEffect(() => {
    if (lockedUntil === null) return
    const timer = window.setTimeout(() => {
      setLockedUntil(null)
      setFormError(null)
    }, Math.max(0, lockedUntil - Date.now()))
    return () => window.clearTimeout(timer)
  }, [lockedUntil])

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const name = event.target.name as keyof LoginFormValues
    setValues((current) => ({ ...current, [name]: event.target.value }))
    // Se quita el error del campo en cuanto el usuario lo corrige.
    setFieldErrors((current) => ({ ...current, [name]: undefined }))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting || lockedUntil !== null) return

    const errors = validateLogin(values)
    setFieldErrors(errors)
    setFormError(null)
    if (hasErrors(errors)) return

    setSubmitting(true)
    try {
      await login(values.identifier, values.password)
      navigate('/', { replace: true })
    } catch (error) {
      setFormError(toLoginErrorMessage(error))
      if (error instanceof ApiError && error.status === 429) {
        // Sin Retry-After se bloquea un minuto, el mínimo que anuncia el backend.
        setLockedUntil(Date.now() + (error.retryAfterSeconds ?? 60) * 1000)
      }
      setSubmitting(false)
    }
  }

  return { values, fieldErrors, formError, submitting, locked: lockedUntil !== null, handleChange, handleSubmit }
}

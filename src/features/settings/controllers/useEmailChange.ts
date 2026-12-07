import { useState, type ChangeEvent } from 'react'
import { ApiError } from '../../../shared/api/httpClient'
import { useAuth } from '../../auth/controllers/authContext'
import { hasErrors } from '../../auth/models/auth.validation'
import { WrongPasswordError } from '../../auth/models/wrongPasswordError'
import { toUserMessage } from '../../auth/services/errorMessages'
import { validateEmailChange, type EmailChangeFormValues } from '../models/settings'
import { profileService } from '../services/profileService'

const EMPTY: EmailChangeFormValues = { email: '', password: '' }

type SendState = { status: 'idle' | 'sending' } | { status: 'sent'; message: string } | { status: 'error'; message: string }

/** Error del servidor ligado al valor con el que se intentó (desaparece al editar el campo). */
type ServerError = { field: keyof EmailChangeFormValues; value: string; message: string }

/**
 * "Cambiar correo" (USER-01, decisión del propietario 2026-12-07): pide el correo nuevo y la
 * contraseña y el backend envía un enlace al correo nuevo. El correo no cambia hasta abrirlo
 * (/confirmar-correo), así que el campo de Información pública sigue mostrando el actual.
 */
export function useEmailChange() {
  const { user, logout } = useAuth()
  const [editing, setEditing] = useState(false)
  const [values, setValues] = useState<EmailChangeFormValues>(EMPTY)
  const [attempted, setAttempted] = useState(false)
  const [serverError, setServerError] = useState<ServerError | null>(null)
  const [send, setSend] = useState<SendState>({ status: 'idle' })

  const errors = validateEmailChange(values, user?.email ?? '')
  if (serverError && !errors[serverError.field] && values[serverError.field] === serverError.value) {
    errors[serverError.field] = serverError.message
  }
  const sending = send.status === 'sending'

  async function persist() {
    setSend({ status: 'sending' })
    try {
      const message = await profileService.requestEmailChange(values.email.trim(), values.password)
      setEditing(false)
      setValues(EMPTY)
      setAttempted(false)
      setServerError(null)
      setSend({ status: 'sent', message })
    } catch (error) {
      if (error instanceof WrongPasswordError) {
        setServerError({ field: 'password', value: values.password, message: 'La contraseña no es correcta.' })
        setSend({ status: 'idle' })
      } else if (error instanceof ApiError && error.status === 401) {
        void logout()
      } else if (error instanceof ApiError && error.status === 409) {
        setServerError({ field: 'email', value: values.email, message: 'Ese correo ya está registrado.' })
        setSend({ status: 'idle' })
      } else {
        setSend({ status: 'error', message: toUserMessage(error) })
      }
    }
  }

  return {
    editing,
    values,
    errors: attempted ? errors : {},
    sending,
    message: send.status === 'sent' || send.status === 'error' ? send.message : null,
    open: () => {
      setEditing(true)
      setValues(EMPTY)
      setAttempted(false)
      setServerError(null)
      setSend({ status: 'idle' })
    },
    cancel: () => {
      if (sending) return
      setEditing(false)
      setSend({ status: 'idle' })
    },
    handleChange: (event: ChangeEvent<HTMLInputElement>) => {
      const { name, value } = event.target
      setValues((current) => ({ ...current, [name]: value }))
      if (send.status === 'error') setSend({ status: 'idle' })
    },
    submit: () => {
      setAttempted(true)
      if (sending || hasErrors(errors)) return
      void persist()
    },
  }
}

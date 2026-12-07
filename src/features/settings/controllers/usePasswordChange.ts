import { useState, type ChangeEvent } from 'react'
import { ApiError } from '../../../shared/api/httpClient'
import { useAuth } from '../../auth/controllers/authContext'
import { hasErrors, validateChangePassword, type ChangePasswordFormValues } from '../../auth/models/auth.validation'
import { WrongPasswordError } from '../../auth/models/wrongPasswordError'
import { authService } from '../../auth/services/authService'
import { toUserMessage } from '../../auth/services/errorMessages'

const EMPTY: ChangePasswordFormValues = { currentPassword: '', password: '', confirmPassword: '' }

type SaveState = { status: 'idle' | 'saving' } | { status: 'done'; message: string } | { status: 'error'; message: string }

/**
 * "Cambiar contraseña" con la sesión iniciada (USER-02, decisión del propietario 2026-12-07):
 * recuadro con la actual, la nueva y su repetición. Los errores se muestran tras el primer intento.
 * La contraseña actual incorrecta llega como WrongPasswordError (no cierra la sesión); con 200 el
 * servicio guarda el par de tokens nuevo y la sesión sigue abierta.
 */
export function usePasswordChange() {
  const { logout } = useAuth()
  const [editing, setEditing] = useState(false)
  const [values, setValues] = useState<ChangePasswordFormValues>(EMPTY)
  const [attempted, setAttempted] = useState(false)
  const [wrongCurrent, setWrongCurrent] = useState<string | null>(null)
  const [save, setSave] = useState<SaveState>({ status: 'idle' })

  const errors = validateChangePassword(values)
  if (!errors.currentPassword && wrongCurrent !== null && wrongCurrent === values.currentPassword) {
    errors.currentPassword = 'La contraseña actual no es correcta.'
  }
  const saving = save.status === 'saving'

  async function persist() {
    setSave({ status: 'saving' })
    try {
      const message = await authService.changePassword(values.currentPassword, values.password)
      setEditing(false)
      setValues(EMPTY)
      setAttempted(false)
      setWrongCurrent(null)
      setSave({ status: 'done', message })
    } catch (error) {
      if (error instanceof WrongPasswordError) {
        setWrongCurrent(values.currentPassword)
        setSave({ status: 'idle' })
        return
      }
      if (error instanceof ApiError && error.status === 401) {
        void logout()
        return
      }
      setSave({ status: 'error', message: toUserMessage(error) })
    }
  }

  return {
    editing,
    values,
    errors: attempted ? errors : {},
    saving,
    /** Mensaje del recuadro (429 u otro error) o, ya cerrado, el de éxito. */
    message: save.status === 'done' || save.status === 'error' ? save.message : null,
    done: save.status === 'done',
    open: () => {
      setEditing(true)
      setValues(EMPTY)
      setAttempted(false)
      setWrongCurrent(null)
      setSave({ status: 'idle' })
    },
    cancel: () => {
      if (saving) return
      setEditing(false)
      setSave({ status: 'idle' })
    },
    handleChange: (event: ChangeEvent<HTMLInputElement>) => {
      const { name, value } = event.target
      setValues((current) => ({ ...current, [name]: value }))
      if (save.status === 'error') setSave({ status: 'idle' })
    },
    submit: () => {
      setAttempted(true)
      if (saving || hasErrors(errors)) return
      void persist()
    },
  }
}

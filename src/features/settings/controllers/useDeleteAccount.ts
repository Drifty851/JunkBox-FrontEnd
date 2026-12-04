import { useState } from 'react'
import { useNavigate } from 'react-router'
import { ApiError } from '../../../shared/api/httpClient'
import { useAuth } from '../../auth/controllers/authContext'
import { toUserMessage } from '../../auth/services/errorMessages'
import { authService } from '../../auth/services/authService'
import { ACCOUNT_DELETION_AVAILABLE } from '../models/settings'

export const DELETION_PENDING_MESSAGE = 'Pendiente del backend: todavía no se puede eliminar la cuenta.'

/**
 * "Eliminar cuenta" (Configuración · Privacidad, 2026-12-02). Pide la contraseña actual y llama a
 * DELETE /users/me (USER-05). Si sale bien, cierra la sesión y vuelve a la landing. Mientras el
 * backend no lo tenga (ACCOUNT_DELETION_AVAILABLE = false), al confirmar solo avisa que está
 * pendiente y no borra nada.
 */
export function useDeleteAccount() {
  const navigate = useNavigate()
  const { logout } = useAuth()
  const [open, setOpen] = useState(false)
  const [password, setPassword] = useState('')
  const [sending, setSending] = useState(false)
  const [message, setMessage] = useState<string | null>(null)

  function close() {
    setOpen(false)
    setPassword('')
  }

  async function confirm() {
    if (password === '' || sending) return
    setMessage(null)
    if (!ACCOUNT_DELETION_AVAILABLE) {
      close()
      setMessage(DELETION_PENDING_MESSAGE)
      return
    }
    setSending(true)
    try {
      await authService.deleteAccount(password)
      close()
      await logout()
      navigate('/', { replace: true })
    } catch (error) {
      setSending(false)
      if (error instanceof ApiError && error.status === 403) {
        setMessage('La contraseña no es correcta.')
        return
      }
      close()
      setMessage(toUserMessage(error))
    }
  }

  return {
    open,
    password,
    sending,
    message,
    start: () => {
      setMessage(null)
      setOpen(true)
    },
    setPassword,
    confirm: () => void confirm(),
    cancel: close,
  }
}

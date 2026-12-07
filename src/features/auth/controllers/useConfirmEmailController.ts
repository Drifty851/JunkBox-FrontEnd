import { useCallback, useEffect, useRef, useState } from 'react'
import { ApiError } from '../../../shared/api/httpClient'
import { authService } from '../services/authService'
import { toUserMessage } from '../services/errorMessages'
import { useAuth } from './authContext'
import { useEmailLinkToken } from './useEmailLinkToken'

export type ConfirmEmailState =
  | { status: 'confirming' }
  | { status: 'confirmed'; message: string }
  /** Sin token, ya usado o caducado (401). */
  | { status: 'invalid' }
  /** El correo nuevo se registró en otra cuenta mientras tanto (409). */
  | { status: 'taken' }
  /** Red o error del servidor: el token no se consumió y se puede reintentar. */
  | { status: 'error'; message: string }

/**
 * Controlador de "Confirmar correo" (POST /users/me/email/confirm con el token del enlace,
 * USER-01). Mismo patrón que useVerifyEmailController: confirma al abrir, una sola vez.
 * Con 200 el backend ya revocó todas las sesiones, así que la de este navegador se cierra.
 */
export function useConfirmEmailController() {
  const token = useEmailLinkToken()
  const { status: authStatus, logout } = useAuth()
  const [state, setState] = useState<ConfirmEmailState>(token === null ? { status: 'invalid' } : { status: 'confirming' })
  const [attempt, setAttempt] = useState(0)
  const startedAttempt = useRef<number | null>(null)

  useEffect(() => {
    if (token === null || startedAttempt.current === attempt) return
    startedAttempt.current = attempt
    authService
      .confirmEmailChange(token)
      .then((message) => setState({ status: 'confirmed', message }))
      .catch((error: unknown) => {
        if (error instanceof ApiError && error.status === 401) setState({ status: 'invalid' })
        else if (error instanceof ApiError && error.status === 409) setState({ status: 'taken' })
        else setState({ status: 'error', message: toUserMessage(error) })
      })
  }, [token, attempt])

  // La sesión puede terminar de restaurarse después de la respuesta: se cierra en cuanto exista.
  useEffect(() => {
    if (state.status === 'confirmed' && authStatus === 'authenticated') void logout()
  }, [state.status, authStatus, logout])

  const retry = useCallback(() => {
    setState({ status: 'confirming' })
    setAttempt((value) => value + 1)
  }, [])

  return { state, retry }
}

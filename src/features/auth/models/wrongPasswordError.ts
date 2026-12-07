import { ApiError } from '../../../shared/api/httpClient'

/**
 * La contraseña que el usuario escribió para confirmar una acción no es correcta.
 * El backend responde 401 con un mensaje propio ("la contraseña actual es incorrecta" en
 * POST /auth/password/change, "credenciales inválidas" en POST /users/me/email), mientras que una
 * sesión caducada responde 401 "no autorizado" (auth_middleware.go). Los adaptadores convierten
 * ese 401 en este error para que `authService.withAccessToken` no renueve la sesión ni repita la
 * petición: cada intento fallido cuenta para el límite del backend (5 por hora en la contraseña).
 */
export class WrongPasswordError extends Error {
  constructor() {
    super('La contraseña no es correcta.')
    this.name = 'WrongPasswordError'
  }
}

/** Convierte el 401 de contraseña incorrecta (`message` exacto del backend) en WrongPasswordError. */
export function rethrowWrongPassword(error: unknown, backendMessage: string): never {
  if (error instanceof ApiError && error.status === 401 && error.message === backendMessage) throw new WrongPasswordError()
  throw error
}

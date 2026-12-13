/**
 * Cliente HTTP mínimo para el backend de Junkbox (Go · Chi).
 *
 * Contrato (README del backend §API REST):
 *  - Base: /api/v1 (en desarrollo, el proxy de Vite la redirige a http://localhost:8080).
 *  - Errores: siempre JSON { "error": "<mensaje>" } con estado 400/401/404/409/500/502.
 */

const API_BASE_URL: string = import.meta.env.VITE_API_BASE_URL ?? '/api/v1'

/** URL completa de una ruta del backend, para lo que no pasa por `request` (por ejemplo un `<audio src>`). */
export const apiUrl = (path: string): string => `${API_BASE_URL}${path}`

/** Cuerpo de error que envía el backend (dto.ErrorResponse). */
interface ErrorResponseBody {
  error: string
}

/**
 * Error con respuesta del backend: conserva el código HTTP, el mensaje `error` y el cuerpo
 * completo (algunos errores traen campos extra, p. ej. `review_id` en el 409 de POST /reviews).
 * `retryAfterSeconds` es la cabecera `Retry-After` en segundos (429 y 503), o null si no viene.
 */
export class ApiError extends Error {
  readonly status: number
  readonly body: unknown
  readonly retryAfterSeconds: number | null

  constructor(status: number, message: string, body: unknown = null, retryAfterSeconds: number | null = null) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.body = body
    this.retryAfterSeconds = retryAfterSeconds
  }
}

/** Lee `Retry-After` en segundos. El backend solo la envía como número; una fecha HTTP se ignora. */
function parseRetryAfter(value: string | null): number | null {
  if (value === null || !/^\d+$/.test(value.trim())) return null
  return Number(value.trim())
}

/** Fallo de red: el backend no respondió (está apagado o el proxy no lo alcanza). */
export class NetworkError extends Error {
  constructor() {
    super('No se pudo conectar con el servidor.')
    this.name = 'NetworkError'
  }
}

interface RequestOptions {
  /** PATCH lo admite el CORS del backend desde USER-01 (commit 4aa2b18). */
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
  /** Se envía como JSON, salvo un FormData (subida de archivos, USER-06), que va tal cual. */
  body?: unknown
  accessToken?: string | null
  signal?: AbortSignal
}

function isErrorResponseBody(value: unknown): value is ErrorResponseBody {
  return (
    typeof value === 'object' &&
    value !== null &&
    'error' in value &&
    typeof (value as { error: unknown }).error === 'string'
  )
}

/** Hace una petición JSON al backend y devuelve el cuerpo tipado, o lanza ApiError/NetworkError. */
export async function request<TResponse>(path: string, options: RequestOptions = {}): Promise<TResponse> {
  const { method = 'GET', body, accessToken, signal } = options
  const isForm = body instanceof FormData
  const headers: Record<string, string> = { Accept: 'application/json' }
  // Con FormData el navegador pone multipart/form-data con su boundary: no se escribe a mano.
  if (body !== undefined && !isForm) headers['Content-Type'] = 'application/json'
  if (accessToken) headers.Authorization = `Bearer ${accessToken}`

  let response: Response
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : isForm ? body : JSON.stringify(body),
      signal,
    })
  } catch (cause) {
    if (cause instanceof DOMException && cause.name === 'AbortError') throw cause
    throw new NetworkError()
  }

  const payload: unknown = await response.json().catch(() => null)

  if (!response.ok) {
    const message = isErrorResponseBody(payload) ? payload.error : 'error interno'
    throw new ApiError(response.status, message, payload, parseRetryAfter(response.headers.get('Retry-After')))
  }

  return payload as TResponse
}

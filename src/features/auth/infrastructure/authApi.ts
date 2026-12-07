import { request } from '../../../shared/api/httpClient'
import { rethrowWrongPassword } from '../models/wrongPasswordError'
import type {
  AuthResponse,
  ChangePasswordRequest,
  ConfirmEmailChangeRequest,
  ForgotPasswordRequest,
  LoginRequest,
  LogoutRequest,
  MessageResponse,
  PasswordChangedResponse,
  RefreshRequest,
  RegisterRequest,
  ResetPasswordRequest,
  TokenPair,
  UserProfile,
  VerifyEmailRequest,
} from '../models/auth.types'

/**
 * Adaptador de los endpoints /api/v1/auth/* del backend (router.go).
 * Solo transporte: no guarda estado ni decide flujos (eso es authService).
 */
export const authApi = {
  /** POST /auth/login → 200 AuthResponse · 400 · 401 "credenciales inválidas". */
  login(body: LoginRequest): Promise<AuthResponse> {
    return request<AuthResponse>('/auth/login', { method: 'POST', body })
  },

  /** POST /auth/register → 201 AuthResponse · 400 validación · 409 email/username duplicado. */
  register(body: RegisterRequest): Promise<AuthResponse> {
    return request<AuthResponse>('/auth/register', { method: 'POST', body })
  },

  /** GET /auth/me (Bearer) → 200 UserProfile · 401. */
  me(accessToken: string): Promise<UserProfile> {
    return request<UserProfile>('/auth/me', { accessToken })
  },

  /**
   * POST /auth/refresh → 200 TokenPair · 401.
   * Exige el access token ANTERIOR (aunque esté expirado) en Authorization.
   */
  refresh(previousAccessToken: string, body: RefreshRequest): Promise<TokenPair> {
    return request<TokenPair>('/auth/refresh', { method: 'POST', body, accessToken: previousAccessToken })
  },

  /** POST /auth/logout (Bearer) → 200 { message } (idempotente). */
  /**
   * DELETE /users/me { password } → 204. Solicitud USER-05 (aún no existe en el backend): borra la
   * cuenta y todo lo que publicó. 403 si la contraseña no es correcta.
   */
  /**
   * POST /auth/password/change (USER-02) → 200 { message, access_token, refresh_token, expires_in }
   * · 400 regla de la contraseña o igual a la actual · 401 "la contraseña actual es incorrecta"
   * (WrongPasswordError) · 429 tras 5 fallos en una hora. Tarda hasta 1,5 s.
   */
  changePassword(body: ChangePasswordRequest, accessToken: string): Promise<PasswordChangedResponse> {
    return request<PasswordChangedResponse>('/auth/password/change', { method: 'POST', body, accessToken }).catch((error: unknown) =>
      rethrowWrongPassword(error, 'la contraseña actual es incorrecta'),
    )
  },

  /**
   * POST /users/me/email/confirm (USER-01) → 200 { message } · 401 "token inválido o expirado" ·
   * 409 si el correo se ocupó mientras tanto. Sin Bearer: el enlace puede abrirse en otro equipo.
   */
  confirmEmailChange(body: ConfirmEmailChangeRequest): Promise<MessageResponse> {
    return request<MessageResponse>('/users/me/email/confirm', { method: 'POST', body })
  },

  deleteAccount(password: string, accessToken: string): Promise<unknown> {
    return request<unknown>('/users/me', { method: 'DELETE', body: { password }, accessToken })
  },

  logout(accessToken: string, body: LogoutRequest): Promise<{ message: string }> {
    return request<{ message: string }>('/auth/logout', { method: 'POST', body, accessToken })
  },

  /**
   * POST /auth/password/forgot → siempre 200 { message } (no revela si el correo existe) ·
   * 400 "email es requerido". Sin Bearer.
   */
  forgotPassword(body: ForgotPasswordRequest): Promise<MessageResponse> {
    return request<MessageResponse>('/auth/password/forgot', { method: 'POST', body })
  },

  /**
   * POST /auth/password/reset → 200 { message } · 400 contraseña inválida (no consume el token) ·
   * 401 "token inválido o expirado". Sin Bearer: se autentica con el token del correo.
   * Cierra todas las sesiones del usuario.
   */
  resetPassword(body: ResetPasswordRequest): Promise<MessageResponse> {
    return request<MessageResponse>('/auth/password/reset', { method: 'POST', body })
  },

  /** POST /auth/email/verify → 200 { message } · 401 "token inválido o expirado". Sin Bearer. */
  verifyEmail(body: VerifyEmailRequest): Promise<MessageResponse> {
    return request<MessageResponse>('/auth/email/verify', { method: 'POST', body })
  },
}

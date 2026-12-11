/**
 * Tipos del contrato de autenticación del backend.
 * Fuente: internal/adapters/primary/http/dto/auth_dto.go, internal/core/domain/user.go
 * y README del backend §API REST (endpoints 2 a 6).
 */

/** domain.UserProfile: GET /auth/me y campo `user` de login/register. */
export interface UserProfile {
  id: string
  username: string
  email: string
  /** Nunca null desde USER-01 (nombre visible obligatorio). */
  display_name: string
  /** Nunca null desde USER-03: el backend asigna el robot de DiceBear si falta. */
  avatar_url: string
  /** El usuario confirmó su correo con el enlace de verificación (commit 51ec315). */
  email_verified: boolean
  created_at: string
  /**
   * Cuenta de Spotify vinculada en el backend (SPOT-01, commit 8388b6b); `null` si no hay.
   * Llega en /auth/me, login, registro y PATCH /users/me.
   */
  spotify: LinkedSpotifyAccount | null
}

/** domain.UserSpotify: datos de la cuenta de Spotify vinculada que expone el backend. */
export interface LinkedSpotifyAccount {
  /** Nombre visible en Spotify; puede faltar según la cuenta. */
  display_name: string | null
}

/** dto.LoginRequest: POST /auth/login. `identifier` admite email o username. */
export interface LoginRequest {
  identifier: string
  password: string
}

/** dto.RegisterRequest: POST /auth/register. El backend rechaza campos desconocidos. */
export interface RegisterRequest {
  username: string
  email: string
  password: string
  /** Obligatorio desde USER-01 (commit 4aa2b18): vacío o ausente responde 400. */
  display_name: string
  /** Opcional: si falta, el backend guarda el robot de DiceBear del username (USER-03). */
  avatar_url?: string
  /** Obligatorio: `false` o ausente responde 400 (AUTH-03, commit 560b33f). */
  terms_accepted: boolean
}

/** domain.TokenPair: respuesta de POST /auth/refresh. */
export interface TokenPair {
  access_token: string
  refresh_token: string
  /** Segundos de vida del access token (900 = 15 min). */
  expires_in: number
}

/** dto.AuthResponse: respuesta de login (200) y register (201). */
export interface AuthResponse extends TokenPair {
  user: UserProfile
}

/** dto.RefreshRequest: POST /auth/refresh (requiere también el access token anterior en Authorization). */
export interface RefreshRequest {
  refresh_token: string
}

/** dto.LogoutRequest: POST /auth/logout. */
export interface LogoutRequest {
  refresh_token: string
  all_sessions?: boolean
}

/** dto.ForgotPasswordRequest: POST /auth/password/forgot. */
export interface ForgotPasswordRequest {
  email: string
}

/** dto.ResetPasswordRequest: POST /auth/password/reset. `token` es el del enlace del correo. */
export interface ResetPasswordRequest {
  token: string
  password: string
}

/** dto.VerifyEmailRequest: POST /auth/email/verify. `token` es el del enlace del correo. */
export interface VerifyEmailRequest {
  token: string
}

/** dto.ChangePasswordRequest: POST /auth/password/change (USER-02, con sesión iniciada). */
export interface ChangePasswordRequest {
  current_password: string
  new_password: string
}

/** dto.PasswordChangedResponse: el mensaje y un par de tokens nuevo (las demás sesiones se cierran). */
export interface PasswordChangedResponse extends TokenPair {
  message: string
}

/** dto.ConfirmEmailChangeRequest: POST /users/me/email/confirm con el token del enlace (USER-01). */
export interface ConfirmEmailChangeRequest {
  token: string
}

/** dto.MessageResponse: respuesta de los endpoints que solo confirman una acción. */
export interface MessageResponse {
  message: string
}

/** Sesión guardada en el cliente. */
export interface StoredSession {
  accessToken: string
  refreshToken: string
  /** Marca de tiempo (ms) en la que expira el access token. */
  accessTokenExpiresAt: number
}

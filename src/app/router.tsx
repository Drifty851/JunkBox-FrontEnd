import { createBrowserRouter, Navigate } from 'react-router'
import { CONFIRM_EMAIL_PATH, FORGOT_PASSWORD_PATH, RESET_PASSWORD_PATH, VERIFY_EMAIL_PATH } from '../features/auth/models/emailLink'
import { ForgotPasswordPage } from '../features/auth/views/ForgotPasswordPage'
import { LoginPage } from '../features/auth/views/LoginPage'
import { RegisterPage } from '../features/auth/views/RegisterPage'
import { ResetPasswordPage } from '../features/auth/views/ResetPasswordPage'
import { ConfirmEmailPage } from '../features/auth/views/ConfirmEmailPage'
import { VerifyEmailPage } from '../features/auth/views/VerifyEmailPage'
import { HomePage } from '../features/home/views/HomePage'
import { PRIVACY_PATH, TERMS_PATH } from '../features/legal/models/legalPaths'
import { PrivacyPage } from '../features/legal/views/PrivacyPage'
import { ALBUM_PATH, ARTIST_PATH, SONG_PATH } from '../features/catalog/models/catalogPaths'
import { AlbumPage } from '../features/catalog/views/AlbumPage'
import { ArtistPage } from '../features/catalog/views/ArtistPage'
import { SongPage } from '../features/catalog/views/SongPage'
import { WRITE_REVIEW_PATH } from '../features/reviews/models/writeReview'
import { REVIEW_PATH } from '../features/reviews/models/reviewDetail'
import { ReviewDetailPage } from '../features/reviews/views/ReviewDetailPage'
import { WriteReviewPage } from '../features/reviews/views/WriteReviewPage'
import { SEARCH_PATH } from '../features/search/models/search.types'
import { SearchPage } from '../features/search/views/SearchPage'
import { SPOTIFY_CALLBACK_PATH } from '../features/player/models/spotify'
import { PROFILE_PATH } from '../features/profile/models/profile'
import { connectionsPath, USER_PROFILE_PATH } from '../features/profile/models/profile'
import { ConnectionsPage } from '../features/profile/views/ConnectionsPage'
import { RECOMMENDATIONS_PATH } from '../features/home/models/home.types'
import { RecommendationsPage } from '../features/home/views/RecommendationsPage'
import { ProfilePage } from '../features/profile/views/ProfilePage'
import { SpotifyCallbackPage } from '../features/player/views/SpotifyCallbackPage'
import { SETTINGS_PATH } from '../features/settings/models/settings'
import { SettingsPage } from '../features/settings/views/SettingsPage'
import { TermsPage } from '../features/legal/views/TermsPage'
import { AppLayout } from './layout/AppLayout'
import { HomeRoute, ProtectedRoute, PublicOnlyRoute } from './routes/RouteGuards'

/**
 * Rutas de la aplicación. Cada módulo nuevo añade aquí sus pantallas.
 *  - /login, /register, /recuperar-contrasena: módulo Autenticación (solo sin sesión).
 *  - /restablecer-contrasena, /verificar-correo: enlaces de los correos del backend. Sin guarda:
 *    pueden abrirse con o sin sesión, y una guarda los redirigiría perdiendo el token.
 *  - /terminos, /privacidad: documentos legales, públicos (con o sin sesión).
 *  - Rutas con sesión: dentro de AppLayout (Navbar + BottomBar).
 *  - /: sin sesión, la landing; con sesión, módulo Inicio (HomeRoute). /buscar?q=: módulo Buscador.
 *  - Sin sesión, las rutas protegidas y las desconocidas llevan a la landing.
 *  - /cancion/:id, /album/:id, /artista/:id: fichas del catálogo.
 *  - /resena/nueva?tipo=&id=: Escribir Reseña (calificaciones y reseñas).
 *  - /perfil: mi perfil; /perfil/seguidores y /perfil/seguidos. /usuario/:username (y sus /seguidores, /seguidos): perfil de otra persona (plantilla). /configuracion: Configuración (menú del avatar). /spotify/callback: retorno de la vinculación con Spotify.
 */
export const router = createBrowserRouter([
  {
    element: <PublicOnlyRoute />,
    children: [
      { path: '/login', element: <LoginPage /> },
      { path: '/register', element: <RegisterPage /> },
      { path: FORGOT_PASSWORD_PATH, element: <ForgotPasswordPage /> },
    ],
  },
  { path: RESET_PASSWORD_PATH, element: <ResetPasswordPage /> },
  { path: VERIFY_EMAIL_PATH, element: <VerifyEmailPage /> },
  { path: CONFIRM_EMAIL_PATH, element: <ConfirmEmailPage /> },
  { path: TERMS_PATH, element: <TermsPage /> },
  { path: PRIVACY_PATH, element: <PrivacyPage /> },
  { path: '/', element: <HomeRoute />, children: [{ index: true, element: <HomePage /> }] },
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <AppLayout />,
        children: [
          { path: RECOMMENDATIONS_PATH, element: <RecommendationsPage /> },
          { path: SEARCH_PATH, element: <SearchPage /> },
          { path: SONG_PATH, element: <SongPage /> },
          { path: ALBUM_PATH, element: <AlbumPage /> },
          { path: ARTIST_PATH, element: <ArtistPage /> },
          { path: WRITE_REVIEW_PATH, element: <WriteReviewPage /> },
          { path: REVIEW_PATH, element: <ReviewDetailPage /> },
          { path: SETTINGS_PATH, element: <SettingsPage /> },
          { path: PROFILE_PATH, element: <ProfilePage /> },
          { path: connectionsPath('followers'), element: <ConnectionsPage tab="followers" /> },
          { path: connectionsPath('following'), element: <ConnectionsPage tab="following" /> },
          { path: USER_PROFILE_PATH, element: <ProfilePage /> },
          { path: `${USER_PROFILE_PATH}/seguidores`, element: <ConnectionsPage tab="followers" /> },
          { path: `${USER_PROFILE_PATH}/seguidos`, element: <ConnectionsPage tab="following" /> },
          { path: SPOTIFY_CALLBACK_PATH, element: <SpotifyCallbackPage /> },
        ],
      },
    ],
  },
  { path: '*', element: <Navigate to="/" replace /> },
])

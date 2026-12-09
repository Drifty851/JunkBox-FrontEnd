# Graph Report - FrontEnd  (2026-12-09)

## Corpus Check
- 180 files · ~107,288 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 3 file(s) not represented in the graph (top: .example 1, (none) 1, .css 1)

## Summary
- 1179 nodes · 3818 edges · 43 communities (41 shown, 2 thin omitted)
- Extraction: 91% EXTRACTED · 9% INFERRED · 0% AMBIGUOUS · INFERRED: 329 edges (avg confidence: 0.93)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `0ae5ba46`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- AlbumPage.tsx
- router.tsx
- cn
- catalogLoaders.ts
- cn.ts
- useAuth
- package.json
- usePasswordChange.ts
- ProfilePage.tsx
- SettingsSections.tsx
- spotifyAuthService.ts
- sdkEngine.ts
- cn
- MusicCard
- httpClient.ts
- authContext.ts
- auth.validation.ts
- spotifyTokenVault.ts
- useReviewComments.ts
- AppLayout.tsx
- compilerOptions
- Solicitudes al Backend de Junkbox
- playerContext.ts
- WriteReviewPage.tsx
- review.types.ts
- AppLayout.tsx
- compilerOptions
- ThemeToggle.tsx
- social.types.ts
- PlayerProvider.tsx
- useHomeController.ts
- Junkbox Frontend
- connectEngine.ts
- SdkPlayer
- authContext.ts
- searchService.ts
- SpotifyError
- useLoginController.ts
- useSettingsController.ts
- useRecommendationFrequency.ts
- ConnectionsPage.tsx
- .oxlintrc.json
- tsconfig.json

## God Nodes (most connected - your core abstractions)
1. `cn()` - 80 edges
2. `react` - 78 edges
3. `useAuth()` - 63 edges
4. `MaskIcon()` - 60 edges
5. `react-router` - 52 edges
6. `toUserMessage()` - 50 edges
7. `FormAlert()` - 37 edges
8. `AlbumPage()` - 31 edges
9. `ArtistPage()` - 29 edges
10. `SongPage()` - 29 edges

## Surprising Connections (you probably didn't know these)
- `2.5 Cliente HTTP y Proxy de Desarrollo` --references--> `NetworkError`  [INFERRED]
  implementacion.md → src/shared/api/httpClient.ts
- `LIKE-03 · Me gusta en las calificaciones` --references--> `Rating`  [INFERRED]
  SOLICITUDES_BACKEND.md → src/features/reviews/models/review.types.ts
- `2.1 Stack y Herramientas` --references--> `useLoad()`  [INFERRED]
  implementacion.md → src/features/catalog/controllers/useLoad.ts
- `4.10.3 Estructura` --references--> `useLoad()`  [INFERRED]
  implementacion.md → src/features/catalog/controllers/useLoad.ts
- `3.6 Decisiones de Implementación` --references--> `FormAlert()`  [INFERRED]
  implementacion.md → src/shared/ui/FormAlert.tsx

## Import Cycles
- None detected.

## Communities (43 total, 2 thin omitted)

### Community 0 - "AlbumPage.tsx"
Cohesion: 0.08
Nodes (75): 12.4 Decisiones de Implementación, 2.2 Arquitectura MVC por Capas, 6.1 Pantallas de Figma, 7.1 Pantallas de Figma, 7.2 Rutas y Estructura, 7.3 Catálogo en cascada (`music/services/catalogService.ts`), 7.4 Carga de datos: `useLoad`, 7.5 Contrato con el Backend (+67 more)

### Community 1 - "router.tsx"
Cohesion: 0.07
Nodes (61): 2.6 Componentes Compartidos, 3.10 Recuperación de Contraseña y Verificación de Correo (2026-11-06), 3.2 Rutas y Flujo, 3.8 Limitaciones Conocidas, 5.3 Términos y documentos legales, react, react-router, useConfirmEmailController() (+53 more)

### Community 2 - "cn"
Cohesion: 0.07
Nodes (51): LoadState, ArtistReviewCard(), MusicPreview, reviewsLabel(), ReviewsSectionProps, SuggestedUser(), userProfilePath(), FollowButton() (+43 more)

### Community 3 - "catalogLoaders.ts"
Cohesion: 0.20
Nodes (18): 6.9 Buscador con datos reales (2026-11-28), PLAY-01 · Vista previa de 30 s, AlbumData, REVIEWS_SHOWN, SongData, musicApi, Album, AlbumDetail (+10 more)

### Community 4 - "cn.ts"
Cohesion: 0.11
Nodes (16): 2.4 Recursos Gráficos de Figma, 4.10.5 Volver a pulsar Inicio, AccountIdentity(), AccountMenu(), AccountMenuProps, AccountSummary, BottomBarProps, Navbar() (+8 more)

### Community 5 - "useAuth"
Cohesion: 0.05
Nodes (63): 10.2 Rutas y Estructura, 10.3 Contrato con el Backend, 10.5 Accesibilidad, 10.6 Limitaciones Conocidas, 10.7 Verificación (2026-11-13), 10. Módulo 8: Configuración, 11.1 Vinculación con Spotify (PKCE), 11. Módulo 9: Spotify y Reproductor (+55 more)

### Community 6 - "package.json"
Cohesion: 0.07
Nodes (37): dependencies, react@^19.3.1, react-dom@^19.3.1, react-router@^8.5.1, tailwindcss@^4.3.3, @tailwindcss/vite@^4.3.3, devDependencies, oxlint@^1.89.0 (+29 more)

### Community 7 - "usePasswordChange.ts"
Cohesion: 0.12
Nodes (25): INITIAL_VALUES, useForgotPasswordController(), handleSubmit(), resend(), send(), useResetPasswordController(), handleSubmit(), ForgotPasswordFormValues (+17 more)

### Community 8 - "ProfilePage.tsx"
Cohesion: 0.16
Nodes (17): EMPTY_SUMMARY, loadProfile(), useProfileController(), CONNECTIONS_SEGMENT, ConnectionsTab, memberSince(), PROFILE_PATH, PROFILE_TAB_PARAM (+9 more)

### Community 9 - "SettingsSections.tsx"
Cohesion: 0.10
Nodes (28): 10.1 Pantallas de Figma, useSpotifyLink(), link(), PreviewState, SaveState, useProfilePhoto(), FREQUENCY_OPTIONS, validateAvatarUrl() (+20 more)

### Community 10 - "spotifyAuthService.ts"
Cohesion: 0.14
Nodes (16): PREMIUM_REQUIRED, spotifyApi, isSecureLinkOrigin(), SPOTIFY_CALLBACK_PATH, SPOTIFY_CLIENT_ID, SPOTIFY_SCOPES, SpotifyCurrentPlayback, SpotifyDevice (+8 more)

### Community 11 - "sdkEngine.ts"
Cohesion: 0.15
Nodes (14): createSdkEngine(), prepare(), INACTIVE, RETRY_DELAYS_MS, SDK_DEVICE_NAME, toSnapshot(), ErrorListener, loadSpotifySdk() (+6 more)

### Community 12 - "cn"
Cohesion: 0.29
Nodes (17): usePlayer(), formatPlaybackTime(), Artwork(), CloseButton(), MiniPlayer(), NowPlaying(), FinishButton(), ICON_BUTTON (+9 more)

### Community 13 - "MusicCard"
Cohesion: 0.11
Nodes (18): 4.10.1 Decisiones del propietario, 4.10.3 Estructura, 4.10.4 Feed: paginación y estados, 4.10.6 Limitaciones Conocidas, 4.10.7 Verificación (2026-11-19), 4.10 Inicio con el backend (2026-11-19), 4.1 Pantallas de Figma, 4.3 Contrato con el Backend (+10 more)

### Community 14 - "httpClient.ts"
Cohesion: 0.17
Nodes (16): ConfirmEmailState, useEmailLinkToken(), INITIAL_VALUES, ResetPasswordStatus, VerifyEmailState, readEmailLinkToken(), authService, refreshSession() (+8 more)

### Community 15 - "authContext.ts"
Cohesion: 0.13
Nodes (21): authApi, sessionStorageAdapter, AuthResponse, ChangePasswordRequest, ConfirmEmailChangeRequest, ForgotPasswordRequest, LoginRequest, LogoutRequest (+13 more)

### Community 16 - "auth.validation.ts"
Cohesion: 0.11
Nodes (26): 10.4 Decisiones de Implementación, INITIAL_VALUES, toRegisterRequest(), useRegisterController(), handleSubmit(), ChangePasswordFormValues, DISPLAY_NAME_MAX_LENGTH, EMAIL_MAX_LENGTH (+18 more)

### Community 17 - "spotifyTokenVault.ts"
Cohesion: 0.33
Nodes (3): getKey(), openDb(), spotifyTokenVault

### Community 18 - "useReviewComments.ts"
Cohesion: 0.16
Nodes (18): CLOSED, emptyChanges(), LocalChanges, RepliesState, ReviewCommentsController, useReviewComments(), useReviewDetailController(), mentionFor() (+10 more)

### Community 19 - "AppLayout.tsx"
Cohesion: 0.06
Nodes (48): 6.2 Rutas y Estructura, 6.3 Contrato con el Backend, 6.4 Decisiones de Implementación, 6.5 Accesibilidad, 6.6 Limitaciones Conocidas, 6.7 Verificación (2026-11-06), 6.8 Buscador · Usuarios (2026-11-15), 6. Módulo 4: Buscador (+40 more)

### Community 20 - "compilerOptions"
Cohesion: 0.10
Nodes (20): compilerOptions, allowArbitraryExtensions, allowImportingTsExtensions, erasableSyntaxOnly, jsx, lib, module, moduleDetection (+12 more)

### Community 21 - "Solicitudes al Backend de Junkbox"
Cohesion: 0.08
Nodes (25): 10. Plantilla para nuevas solicitudes, 11. Historial de cambios, 2. Módulo: Autenticación (Iniciar sesión / Registrarse), 3. Módulo: Inicio, 4. Módulo: Buscador, 5. Módulo: Cuenta y Configuración, 7. Módulo: Fichas (Canción, Álbum, Artista) y Calificaciones, 8. Módulo: Landing (sin sesión) (+17 more)

### Community 22 - "playerContext.ts"
Cohesion: 0.21
Nodes (10): 11.2 Reproductor (SDK y MiniPlayer), PlayerContextValue, useOpenSongPage(), open(), INITIAL_VOLUME, NowPlaying, PendingSwitch, PlayerState (+2 more)

### Community 23 - "WriteReviewPage.tsx"
Cohesion: 0.07
Nodes (36): 8.1 Pantallas de Figma, 8.2 Rutas y Flujo, 8.3 Contrato con el Backend, 8.4 Decisiones de Implementación, 8.5 Accesibilidad, 8.6 Limitaciones Conocidas, 8.7 Verificación (2026-11-06, flujo completo en Edge headless con `cesar`), 8.9 Me gusta y Seguir (2026-11-19) (+28 more)

### Community 24 - "review.types.ts"
Cohesion: 0.16
Nodes (20): 4.10.2 Contrato con el Backend, MyContribution, RemovalKind, ReviewTargetView, WriteReviewController, reviewsApi, CreateReviewRequest, RateRequest (+12 more)

### Community 25 - "AppLayout.tsx"
Cohesion: 0.20
Nodes (8): BOTTOM_BAR_ITEMS, CREATE_REVIEW_ITEM, HOME_ITEM, NAVBAR_LINKS, PROFILE_ITEM, SEARCH_ITEM, SETTINGS_PATH, SETTINGS_PATH

### Community 26 - "compilerOptions"
Cohesion: 0.11
Nodes (17): compilerOptions, allowImportingTsExtensions, erasableSyntaxOnly, lib, module, moduleDetection, noEmit, noFallthroughCasesInSwitch (+9 more)

### Community 27 - "ThemeToggle.tsx"
Cohesion: 0.28
Nodes (9): 2.3 Tokens de Diseño y Temas, ThemeToggle(), getTheme(), listeners, setTheme(), subscribeTheme(), systemTheme(), Theme (+1 more)

### Community 28 - "social.types.ts"
Cohesion: 0.20
Nodes (18): 12.8 Perfil con datos reales (2026-11-19), ReviewAuthor, socialApi, CommentPage, ConnectionKind, ConnectionsPage, ConnectionUser, FeedPage (+10 more)

### Community 29 - "PlayerProvider.tsx"
Cohesion: 0.26
Nodes (11): PlayerContext, notice(), noticeFor(), NOTICES, PlayerProvider(), sleep(), PlaybackMode, INITIAL_PLAYER_STATE (+3 more)

### Community 30 - "useHomeController.ts"
Cohesion: 0.12
Nodes (27): HomeController, loadRecommendations(), loadSuggestions(), useHomeController(), FeedState, HomeFeedController, reviewId(), useHomeFeed() (+19 more)

### Community 31 - "Junkbox Frontend"
Cohesion: 0.13
Nodes (13): Conexión con el backend, Desde un iPhone (o cualquier teléfono) en la misma red Wi-Fi, Estructura de carpetas, https en desarrollo con mkcert (TEMPORAL, hasta tener hosting), Junkbox Frontend, Módulos, Navegadores compatibles, Probar en el teléfono y en otros navegadores (+5 more)

### Community 32 - "connectEngine.ts"
Cohesion: 0.25
Nodes (12): 11.3 Motores de reproducción y Spotify Connect (2026-11-19), createConnectEngine(), prepare(), send(), HANDHELD, pickDevice(), toTarget(), EngineErrorKind (+4 more)

### Community 34 - "authContext.ts"
Cohesion: 0.13
Nodes (19): 3.1 Pantallas de Figma, 3.3 Contrato con el Backend, 3.4 Validación en el Cliente, 3.5 Sesión y Tokens, 3.6 Decisiones de Implementación, 3.7 Accesibilidad, 3.9 Verificación del Módulo (2026-11-02), 3. Módulo 1: Autenticación (Iniciar sesión / Registrarse) (+11 more)

### Community 35 - "searchService.ts"
Cohesion: 0.18
Nodes (9): homeApi, homeService, ALBUM_KINDS, Limits, normalize(), PAGE_LIMITS, relevance(), SUGGESTION_LIMITS (+1 more)

### Community 36 - "SpotifyError"
Cohesion: 0.40
Nodes (3): command(), SpotifyError, tokenRequest()

### Community 37 - "useLoginController.ts"
Cohesion: 0.33
Nodes (7): INITIAL_VALUES, useLoginController(), handleSubmit(), FieldErrors, LoginFormValues, validateLogin(), toLoginErrorMessage()

### Community 38 - "useSettingsController.ts"
Cohesion: 0.19
Nodes (12): initialValues(), PASSWORD_RESET_COOLDOWN_SECONDS, PasswordResetState, ProfileSaveState, RFC-3339, usernameCooldownMessage(), useSettingsController(), requestPasswordReset() (+4 more)

### Community 40 - "useRecommendationFrequency.ts"
Cohesion: 0.21
Nodes (14): Choice, initialChoice(), legacyStorageKey(), loadPreferences(), SaveStatus, useRecommendationFrequency(), choose(), preferencesApi (+6 more)

### Community 41 - "ConnectionsPage.tsx"
Cohesion: 0.21
Nodes (17): connectionsPath(), panelId(), tabId(), connectionId(), ConnectionRow(), ConnectionsPage(), EMPTY_TEXT, RowSkeletons() (+9 more)

### Community 42 - ".oxlintrc.json"
Cohesion: 0.33
Nodes (5): plugins, rules, react/only-export-components, react/rules-of-hooks, $schema

## Knowledge Gaps
- **2 isolated node(s):** `RFC-3339`, `RFC-3339`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 322 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **2 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `router.tsx` to `AlbumPage.tsx`, `cn`, `cn.ts`, `useAuth`, `package.json`, `usePasswordChange.ts`, `ProfilePage.tsx`, `SettingsSections.tsx`, `spotifyAuthService.ts`, `cn`, `httpClient.ts`, `auth.validation.ts`, `useReviewComments.ts`, `AppLayout.tsx`, `playerContext.ts`, `WriteReviewPage.tsx`, `review.types.ts`, `ThemeToggle.tsx`, `PlayerProvider.tsx`, `useHomeController.ts`, `authContext.ts`, `useLoginController.ts`, `useSettingsController.ts`, `useRecommendationFrequency.ts`, `ConnectionsPage.tsx`?**
  _High betweenness centrality (0.182) - this node is a cross-community bridge._
- **Are the 4 inferred relationships involving `MaskIcon()` (e.g. with `10.4 Decisiones de Implementación` and `12.4 Decisiones de Implementación`) actually correct?**
  _`MaskIcon()` has 4 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-3339`, `RFC-3339` to the rest of the system?**
  _2 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `AlbumPage.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.07907310081223125 - nodes in this community are weakly interconnected._
- **Why does `cn()` connect `cn` to `AlbumPage.tsx`, `router.tsx`, `cn`, `cn.ts`, `useAuth`, `ConnectionsPage.tsx`, `SettingsSections.tsx`, `MusicCard`, `AppLayout.tsx`, `WriteReviewPage.tsx`, `ThemeToggle.tsx`?**
  _High betweenness centrality (0.084) - this node is a cross-community bridge._
- **Should `router.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.06895745675549322 - nodes in this community are weakly interconnected._
- **Why does `react-router` connect `router.tsx` to `AlbumPage.tsx`, `cn`, `cn.ts`, `useAuth`, `package.json`, `ProfilePage.tsx`, `SettingsSections.tsx`, `cn`, `MusicCard`, `httpClient.ts`, `auth.validation.ts`, `useReviewComments.ts`, `AppLayout.tsx`, `playerContext.ts`, `review.types.ts`, `AppLayout.tsx`, `useHomeController.ts`, `authContext.ts`, `useLoginController.ts`, `ConnectionsPage.tsx`?**
  _High betweenness centrality (0.073) - this node is a cross-community bridge._
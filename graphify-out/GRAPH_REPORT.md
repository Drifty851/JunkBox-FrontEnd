# Graph Report - FrontEnd  (2026-12-07)

## Corpus Check
- 180 files · ~107,206 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 3 file(s) not represented in the graph (top: .example 1, (none) 1, .css 1)

## Summary
- 1178 nodes · 3811 edges · 47 communities (45 shown, 2 thin omitted)
- Extraction: 91% EXTRACTED · 9% INFERRED · 0% AMBIGUOUS · INFERRED: 329 edges (avg confidence: 0.93)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `b5b4c21a`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- AlbumPage.tsx
- router.tsx
- cn
- catalogLoaders.ts
- Guía de Implementación del Frontend de Junkbox
- AppLayout.tsx
- package.json
- usePasswordChange.ts
- ProfilePage.tsx
- SettingsSections.tsx
- spotifyAuthService.ts
- sdkEngine.ts
- MaskIcon
- 8. Módulo 6: Calificaciones y Reseñas
- httpClient.ts
- authContext.ts
- auth.validation.ts
- spotifyTokenVault.ts
- useReviewComments.ts
- AppLayout.tsx
- compilerOptions
- Solicitudes al Backend de Junkbox
- react
- useWriteReviewController.ts
- review.types.ts
- HomeFeed.tsx
- compilerOptions
- useEmailChange.ts
- social.types.ts
- PlayerProvider.tsx
- useHomeController.ts
- Junkbox Frontend
- connectEngine.ts
- SdkPlayer
- App.tsx
- searchService.ts
- 12. Módulo 10: Perfil
- useLoginController.ts
- toUserMessage
- 9. Módulo 7: Landing (usuarios sin sesión)
- useRecommendationFrequency.ts
- ConnectionsPage.tsx
- .oxlintrc.json
- 7. Módulo: Fichas (Canción, Álbum, Artista) y Calificaciones
- 10. Módulo 8: Configuración
- tsconfig.json
- Probar en el teléfono y en otros navegadores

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
- `3.3 Contrato con el Backend` --references--> `UserProfile`  [INFERRED]
  implementacion.md → src/features/auth/models/auth.types.ts
- `3.9 Verificación del Módulo (2026-11-02)` --references--> `UserProfile`  [INFERRED]
  implementacion.md → src/features/auth/models/auth.types.ts
- `3.4 Validación en el Cliente` --references--> `validatePassword()`  [INFERRED]
  implementacion.md → src/features/auth/models/auth.validation.ts
- `LIKE-03 · Me gusta en las calificaciones` --references--> `Rating`  [INFERRED]
  SOLICITUDES_BACKEND.md → src/features/reviews/models/review.types.ts
- `PROF-03 · Estadísticas del perfil` --references--> `useProfileController()`  [INFERRED]
  SOLICITUDES_BACKEND.md → src/features/profile/controllers/useProfileController.ts

## Import Cycles
- None detected.

## Communities (47 total, 2 thin omitted)

### Community 0 - "AlbumPage.tsx"
Cohesion: 0.07
Nodes (78): 12.4 Decisiones de Implementación, 2.2 Arquitectura MVC por Capas, 6.1 Pantallas de Figma, 7.1 Pantallas de Figma, 7.2 Rutas y Estructura, 7.3 Catálogo en cascada (`music/services/catalogService.ts`), 7.4 Carga de datos: `useLoad`, 7.5 Contrato con el Backend (+70 more)

### Community 1 - "router.tsx"
Cohesion: 0.06
Nodes (64): 2.6 Componentes Compartidos, 3.10 Recuperación de Contraseña y Verificación de Correo (2026-11-06), 3.1 Pantallas de Figma, 3.2 Rutas y Flujo, 3.3 Contrato con el Backend, 3.4 Validación en el Cliente, 3.6 Decisiones de Implementación, 3.7 Accesibilidad (+56 more)

### Community 2 - "cn"
Cohesion: 0.06
Nodes (64): 14. Historial, 2.4 Recursos Gráficos de Figma, 4.10.1 Decisiones del propietario, 4.6 Accesibilidad, 5.1 Menú de cuenta (`shared/layout/AccountMenu.tsx`), 8.9 Me gusta y Seguir (2026-11-19), ArtistReviewCard(), MusicPreview (+56 more)

### Community 3 - "catalogLoaders.ts"
Cohesion: 0.19
Nodes (19): 6.9 Buscador con datos reales (2026-11-28), PLAY-01 · Vista previa de 30 s, AlbumData, REVIEWS_SHOWN, SongData, musicApi, Album, AlbumDetail (+11 more)

### Community 4 - "Guía de Implementación del Frontend de Junkbox"
Cohesion: 0.17
Nodes (12): 11.1 Vinculación con Spotify (PKCE), 11. Módulo 9: Spotify y Reproductor, 13. Verificación, 1. Contexto y Decisiones Globales, 2.1 Stack y Herramientas, 2.5 Cliente HTTP y Proxy de Desarrollo, 2. Fundamentos, 5.2 Avatar por defecto (+4 more)

### Community 5 - "AppLayout.tsx"
Cohesion: 0.05
Nodes (57): 10.2 Rutas y Estructura, 12.2 Rutas y Estructura, 4.10.2 Contrato con el Backend, 4.10.3 Estructura, 4.10.4 Feed: paginación y estados, 4.10.5 Volver a pulsar Inicio, 4.10.6 Limitaciones Conocidas, 4.10.7 Verificación (2026-11-19) (+49 more)

### Community 6 - "package.json"
Cohesion: 0.07
Nodes (37): dependencies, react@^19.3.1, react-dom@^19.3.1, react-router@^8.5.1, tailwindcss@^4.3.3, @tailwindcss/vite@^4.3.3, devDependencies, oxlint@^1.89.0 (+29 more)

### Community 7 - "usePasswordChange.ts"
Cohesion: 0.14
Nodes (18): INITIAL_VALUES, useForgotPasswordController(), handleSubmit(), resend(), send(), useResetPasswordController(), handleSubmit(), ChangePasswordFormValues (+10 more)

### Community 8 - "ProfilePage.tsx"
Cohesion: 0.18
Nodes (15): EMPTY_SUMMARY, loadProfile(), useProfileController(), CONNECTIONS_SEGMENT, ConnectionsTab, memberSince(), PROFILE_PATH, PROFILE_TAB_PARAM (+7 more)

### Community 9 - "SettingsSections.tsx"
Cohesion: 0.12
Nodes (24): 10.1 Pantallas de Figma, useSpotifyLink(), link(), PasswordResetState, FREQUENCY_OPTIONS, EditorPanel(), EmailChange(), PanelActions() (+16 more)

### Community 10 - "spotifyAuthService.ts"
Cohesion: 0.13
Nodes (18): command(), PREMIUM_REQUIRED, spotifyApi, SpotifyError, tokenRequest(), isSecureLinkOrigin(), SPOTIFY_CALLBACK_PATH, SPOTIFY_CLIENT_ID (+10 more)

### Community 11 - "sdkEngine.ts"
Cohesion: 0.15
Nodes (14): createSdkEngine(), prepare(), INACTIVE, RETRY_DELAYS_MS, SDK_DEVICE_NAME, toSnapshot(), ErrorListener, loadSpotifySdk() (+6 more)

### Community 12 - "MaskIcon"
Cohesion: 0.10
Nodes (34): 11.2 Reproductor (SDK y MiniPlayer), 2.3 Tokens de Diseño y Temas, RECOMMENDATIONS_PATH, RecommendationsSection(), usePlayer(), useOpenSongPage(), open(), formatPlaybackTime() (+26 more)

### Community 13 - "8. Módulo 6: Calificaciones y Reseñas"
Cohesion: 0.12
Nodes (16): 8.1 Pantallas de Figma, 8.2 Rutas y Flujo, 8.3 Contrato con el Backend, 8.4 Decisiones de Implementación, 8.5 Accesibilidad, 8.6 Limitaciones Conocidas, 8.7 Verificación (2026-11-06, flujo completo en Edge headless con `cesar`), 8. Módulo 6: Calificaciones y Reseñas (+8 more)

### Community 14 - "httpClient.ts"
Cohesion: 0.14
Nodes (17): ConfirmEmailState, useConfirmEmailController(), useEmailLinkToken(), INITIAL_VALUES, ResetPasswordStatus, useVerifyEmailController(), VerifyEmailState, ResetPasswordFormValues (+9 more)

### Community 15 - "authContext.ts"
Cohesion: 0.21
Nodes (16): authApi, sessionStorageAdapter, AuthResponse, ChangePasswordRequest, ConfirmEmailChangeRequest, ForgotPasswordRequest, LoginRequest, LogoutRequest (+8 more)

### Community 16 - "auth.validation.ts"
Cohesion: 0.13
Nodes (25): 10.4 Decisiones de Implementación, INITIAL_VALUES, toRegisterRequest(), useRegisterController(), handleSubmit(), DISPLAY_NAME_MAX_LENGTH, EMAIL_MAX_LENGTH, EMAIL_PATTERN (+17 more)

### Community 17 - "spotifyTokenVault.ts"
Cohesion: 0.33
Nodes (3): getKey(), openDb(), spotifyTokenVault

### Community 18 - "useReviewComments.ts"
Cohesion: 0.13
Nodes (24): HomeFeedController, reviewId(), useHomeFeed(), CLOSED, emptyChanges(), LocalChanges, RepliesState, ReviewCommentsController (+16 more)

### Community 19 - "AppLayout.tsx"
Cohesion: 0.07
Nodes (43): 6.2 Rutas y Estructura, 6.3 Contrato con el Backend, 6.4 Decisiones de Implementación, 6.5 Accesibilidad, 6.6 Limitaciones Conocidas, 6.7 Verificación (2026-11-06), 6.8 Buscador · Usuarios (2026-11-15), 6. Módulo 4: Buscador (+35 more)

### Community 20 - "compilerOptions"
Cohesion: 0.10
Nodes (20): compilerOptions, allowArbitraryExtensions, allowImportingTsExtensions, erasableSyntaxOnly, jsx, lib, module, moduleDetection (+12 more)

### Community 21 - "Solicitudes al Backend de Junkbox"
Cohesion: 0.11
Nodes (18): 10. Plantilla para nuevas solicitudes, 11. Historial de cambios, 2. Módulo: Autenticación (Iniciar sesión / Registrarse), 3. Módulo: Inicio, 4. Módulo: Buscador, 5. Módulo: Cuenta y Configuración, 8. Módulo: Landing (sin sesión), 9. Módulo: Perfil (+10 more)

### Community 22 - "react"
Cohesion: 0.19
Nodes (15): react, AuthContext, AuthContextValue, AuthStatus, useAuth(), RegisterRequest, UserProfile, spotifyAuthService (+7 more)

### Community 23 - "useWriteReviewController.ts"
Cohesion: 0.14
Nodes (23): loadMine(), RemovalKind, ReviewTargetView, useWriteReviewController(), WriteReviewController, ReviewTargetType, countCharacters(), isReviewTargetType() (+15 more)

### Community 24 - "review.types.ts"
Cohesion: 0.16
Nodes (16): 1. Contratos vigentes del backend, ReviewsSectionProps, MyContribution, reviewsApi, CreateReviewRequest, RateRequest, Rating, Review (+8 more)

### Community 25 - "HomeFeed.tsx"
Cohesion: 0.26
Nodes (10): CommunitySuggestion(), SuggestedUser(), EMPTY, HomeFeed(), Skeletons(), TABS, HomeContent(), HomePage() (+2 more)

### Community 26 - "compilerOptions"
Cohesion: 0.11
Nodes (17): compilerOptions, allowImportingTsExtensions, erasableSyntaxOnly, lib, module, moduleDetection, noEmit, noFallthroughCasesInSwitch (+9 more)

### Community 27 - "useEmailChange.ts"
Cohesion: 0.14
Nodes (15): rethrowWrongPassword(), WrongPasswordError, EMPTY, SendState, ServerError, PreviewState, SaveState, useProfilePhoto() (+7 more)

### Community 28 - "social.types.ts"
Cohesion: 0.20
Nodes (17): 12.8 Perfil con datos reales (2026-11-19), ReviewAuthor, socialApi, CommentPage, ConnectionKind, ConnectionsPage, ConnectionUser, FeedPage (+9 more)

### Community 29 - "PlayerProvider.tsx"
Cohesion: 0.18
Nodes (17): PlayerContext, PlayerContextValue, notice(), noticeFor(), NOTICES, PlayerProvider(), sleep(), EngineErrorKind (+9 more)

### Community 30 - "useHomeController.ts"
Cohesion: 0.19
Nodes (17): LoadState, HomeController, loadRecommendations(), loadSuggestions(), useHomeController(), FeedState, homeApi, FEED_TAB_PARAM (+9 more)

### Community 31 - "Junkbox Frontend"
Cohesion: 0.18
Nodes (9): Conexión con el backend, Estructura de carpetas, Junkbox Frontend, Módulos, Puesta en marcha rápida, Requisitos, Scripts, Tema Claro / Oscuro (+1 more)

### Community 32 - "connectEngine.ts"
Cohesion: 0.24
Nodes (10): 11.3 Motores de reproducción y Spotify Connect (2026-11-19), createConnectEngine(), prepare(), send(), HANDHELD, pickDevice(), toTarget(), NoDeviceError (+2 more)

### Community 34 - "App.tsx"
Cohesion: 0.24
Nodes (7): 12.3 Contrato con el Backend, 3.5 Sesión y Tokens, 4.3 Contrato con el Backend, App(), router, AuthProvider(), rootElement

### Community 35 - "searchService.ts"
Cohesion: 0.24
Nodes (7): ALBUM_KINDS, Limits, normalize(), PAGE_LIMITS, relevance(), SUGGESTION_LIMITS, suggestionScore()

### Community 36 - "12. Módulo 10: Perfil"
Cohesion: 0.29
Nodes (7): 12.1 Pantallas de Figma, 12.5 Accesibilidad, 12.6 Limitaciones Conocidas, 12.7 Verificación (2026-11-15), 12. Módulo 10: Perfil, MusicHeroProps, RatingSummary

### Community 37 - "useLoginController.ts"
Cohesion: 0.33
Nodes (7): INITIAL_VALUES, useLoginController(), handleSubmit(), FieldErrors, LoginFormValues, validateLogin(), toLoginErrorMessage()

### Community 38 - "toUserMessage"
Cohesion: 0.23
Nodes (13): sentenceCase(), toUserMessage(), useDeleteAccount(), close(), confirm(), useEmailChange(), persist(), initialValues() (+5 more)

### Community 39 - "9. Módulo 7: Landing (usuarios sin sesión)"
Cohesion: 0.33
Nodes (6): 9.1 Diseño, 9.4 Decisiones de Implementación, 9.5 Accesibilidad, 9.6 Limitaciones Conocidas, 9.7 Verificación (2026-11-11; ajuste del 2026-11-13 al final), 9. Módulo 7: Landing (usuarios sin sesión)

### Community 40 - "useRecommendationFrequency.ts"
Cohesion: 0.23
Nodes (12): Choice, initialChoice(), legacyStorageKey(), loadPreferences(), SaveStatus, useRecommendationFrequency(), choose(), preferencesApi (+4 more)

### Community 41 - "ConnectionsPage.tsx"
Cohesion: 0.21
Nodes (17): connectionsPath(), panelId(), tabId(), connectionId(), ConnectionRow(), ConnectionsPage(), EMPTY_TEXT, RowSkeletons() (+9 more)

### Community 42 - ".oxlintrc.json"
Cohesion: 0.33
Nodes (5): plugins, rules, react/only-export-components, react/rules-of-hooks, $schema

### Community 43 - "7. Módulo: Fichas (Canción, Álbum, Artista) y Calificaciones"
Cohesion: 0.29
Nodes (7): 7. Módulo: Fichas (Canción, Álbum, Artista) y Calificaciones, ART-01 · Ubicación y oyentes del artista, CAT-01 · Sincronizar la discografía de un artista desde Spotify, LIKE-02 · Me gusta en los comentarios, LIKE-03 · Me gusta en las calificaciones, RATE-01 · Reparto de votos por estrellas, REV-02 · Consultar mi reseña de un objetivo

### Community 44 - "10. Módulo 8: Configuración"
Cohesion: 0.40
Nodes (5): 10.3 Contrato con el Backend, 10.5 Accesibilidad, 10.6 Limitaciones Conocidas, 10.7 Verificación (2026-11-13), 10. Módulo 8: Configuración

### Community 46 - "Probar en el teléfono y en otros navegadores"
Cohesion: 0.50
Nodes (4): Desde un iPhone (o cualquier teléfono) en la misma red Wi-Fi, https en desarrollo con mkcert (TEMPORAL, hasta tener hosting), Navegadores compatibles, Probar en el teléfono y en otros navegadores

## Knowledge Gaps
- **2 isolated node(s):** `RFC-3339`, `RFC-3339`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 322 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **2 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `react` to `AlbumPage.tsx`, `router.tsx`, `cn`, `AppLayout.tsx`, `package.json`, `usePasswordChange.ts`, `ProfilePage.tsx`, `SettingsSections.tsx`, `MaskIcon`, `8. Módulo 6: Calificaciones y Reseñas`, `httpClient.ts`, `auth.validation.ts`, `useReviewComments.ts`, `AppLayout.tsx`, `useWriteReviewController.ts`, `useEmailChange.ts`, `PlayerProvider.tsx`, `useHomeController.ts`, `App.tsx`, `useLoginController.ts`, `useRecommendationFrequency.ts`, `ConnectionsPage.tsx`?**
  _High betweenness centrality (0.158) - this node is a cross-community bridge._
- **Are the 4 inferred relationships involving `MaskIcon()` (e.g. with `10.4 Decisiones de Implementación` and `12.4 Decisiones de Implementación`) actually correct?**
  _`MaskIcon()` has 4 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-3339`, `RFC-3339` to the rest of the system?**
  _2 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `AlbumPage.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.07366838487972509 - nodes in this community are weakly interconnected._
- **Why does `cn()` connect `cn` to `AlbumPage.tsx`, `router.tsx`, `AppLayout.tsx`, `ConnectionsPage.tsx`, `SettingsSections.tsx`, `MaskIcon`, `8. Módulo 6: Calificaciones y Reseñas`, `AppLayout.tsx`, `useWriteReviewController.ts`?**
  _High betweenness centrality (0.069) - this node is a cross-community bridge._
- **Should `router.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.064501679731243 - nodes in this community are weakly interconnected._
- **Why does `react-router` connect `router.tsx` to `AlbumPage.tsx`, `App.tsx`, `cn`, `useLoginController.ts`, `AppLayout.tsx`, `package.json`, `ProfilePage.tsx`, `ConnectionsPage.tsx`, `SettingsSections.tsx`, `MaskIcon`, `httpClient.ts`, `auth.validation.ts`, `useReviewComments.ts`, `AppLayout.tsx`, `react`, `useWriteReviewController.ts`, `HomeFeed.tsx`, `useHomeController.ts`?**
  _High betweenness centrality (0.066) - this node is a cross-community bridge._
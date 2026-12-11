# Graph Report - FrontEnd  (2026-12-10)

## Corpus Check
- 186 files · ~108,899 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 3 file(s) not represented in the graph (top: .example 1, (none) 1, .css 1)

## Summary
- 1196 nodes · 3900 edges · 47 communities (44 shown, 3 thin omitted)
- Extraction: 91% EXTRACTED · 9% INFERRED · 0% AMBIGUOUS · INFERRED: 335 edges (avg confidence: 0.93)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `45f8876a`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- AlbumPage.tsx
- router.tsx
- useEmailChange.ts
- catalogLoaders.ts
- SearchResultsView.tsx
- 14. Historial
- package.json
- CommentThread.tsx
- ConnectionsPage.tsx
- SettingsSections.tsx
- PlayerProvider.tsx
- StarRatingInput
- cn
- MusicCard
- authContext.ts
- react
- auth.validation.ts
- DetailParts.tsx
- connectEngine.ts
- useSearchController.ts
- compilerOptions
- useWriteReviewController.ts
- SearchPage.tsx
- SdkPlayer
- useForgotPasswordController.ts
- NavbarSearch.tsx
- compilerOptions
- SpotifyError
- 7. Módulo 5: Fichas del catálogo (Canción, Álbum, Artista)
- NoDeviceError
- social.types.ts
- Junkbox Frontend
- sdkEngine.ts
- spotifyPlaybackSdk.ts
- App.tsx
- searchService.ts
- WriteReviewPage.tsx
- useSettingsController.ts
- 8. Módulo 6: Calificaciones y Reseñas
- useRecommendationFrequency.ts
- .oxlintrc.json
- 6. Módulo 4: Buscador
- Guía de Implementación del Frontend de Junkbox
- tsconfig.json
- LandingPage.tsx
- 9. Módulo 7: Landing (usuarios sin sesión)
- vercel.json

## God Nodes (most connected - your core abstractions)
1. `cn()` - 80 edges
2. `react` - 79 edges
3. `useAuth()` - 63 edges
4. `MaskIcon()` - 60 edges
5. `react-router` - 53 edges
6. `toUserMessage()` - 52 edges
7. `FormAlert()` - 39 edges
8. `AlbumPage()` - 31 edges
9. `ArtistPage()` - 30 edges
10. `ApiError` - 30 edges

## Surprising Connections (you probably didn't know these)
- `PROF-03 · Estadísticas del perfil` --references--> `useProfileController()`  [INFERRED]
  SOLICITUDES_BACKEND.md → src/features/profile/controllers/useProfileController.ts
- `2.1 Stack y Herramientas` --references--> `useLoad()`  [INFERRED]
  implementacion.md → src/features/catalog/controllers/useLoad.ts
- `2.5 Cliente HTTP y Proxy de Desarrollo` --references--> `NetworkError`  [INFERRED]
  implementacion.md → src/shared/api/httpClient.ts
- `3.3 Contrato con el Backend` --references--> `UserProfile`  [INFERRED]
  implementacion.md → src/features/auth/models/auth.types.ts
- `3.4 Validación en el Cliente` --references--> `validatePassword()`  [INFERRED]
  implementacion.md → src/features/auth/models/auth.validation.ts

## Import Cycles
- None detected.

## Communities (47 total, 3 thin omitted)

### Community 0 - "AlbumPage.tsx"
Cohesion: 0.22
Nodes (28): 2.2 Arquitectura MVC por Capas, loadArtist(), loadDiscography(), loadMyRating(), loadReviews(), reviewsKey(), useDiscographySync(), useLoad() (+20 more)

### Community 1 - "router.tsx"
Cohesion: 0.07
Nodes (64): 2.6 Componentes Compartidos, 3.10 Recuperación de Contraseña y Verificación de Correo (2026-11-06), 3.1 Pantallas de Figma, 3.2 Rutas y Flujo, 3.3 Contrato con el Backend, 3.4 Validación en el Cliente, 3.6 Decisiones de Implementación, 3.7 Accesibilidad (+56 more)

### Community 2 - "useEmailChange.ts"
Cohesion: 0.13
Nodes (15): ChangePasswordFormValues, rethrowWrongPassword(), WrongPasswordError, EMPTY, SendState, ServerError, EMPTY, SaveState (+7 more)

### Community 3 - "catalogLoaders.ts"
Cohesion: 0.16
Nodes (22): 6.9 Buscador con datos reales (2026-11-28), PLAY-01 · Vista previa de 30 s, AlbumData, loadAlbum(), loadSong(), optional(), REVIEWS_SHOWN, SongData (+14 more)

### Community 4 - "SearchResultsView.tsx"
Cohesion: 0.17
Nodes (19): 6.1 Pantallas de Figma, PROF-02 · Listar mis calificaciones (historial), PROF-04 · "Suena mucho por aquí", loadAll(), RecommendationsPage(), AlbumSection(), albumSubtitle(), ArtistSection() (+11 more)

### Community 5 - "14. Historial"
Cohesion: 0.31
Nodes (14): 10.2 Rutas y Estructura, 12.2 Rutas y Estructura, 14. Historial, 4.1 Pantallas de Figma, 4.2 Rutas y Estructura, 8.8 Reseña Completa y comentarios (2026-11-15), 9.2 Rutas, AppLayout() (+6 more)

### Community 6 - "package.json"
Cohesion: 0.07
Nodes (37): dependencies, react@^19.3.1, react-dom@^19.3.1, react-router@^8.5.1, tailwindcss@^4.3.3, @tailwindcss/vite@^4.3.3, devDependencies, oxlint@^1.89.0 (+29 more)

### Community 7 - "CommentThread.tsx"
Cohesion: 0.06
Nodes (61): 2.1 Stack y Herramientas, 2.4 Recursos Gráficos de Figma, 2.5 Cliente HTTP y Proxy de Desarrollo, 2. Fundamentos, ArtistReviewCard(), MusicPreview, reviewsLabel(), CommunitySuggestion() (+53 more)

### Community 8 - "ConnectionsPage.tsx"
Cohesion: 0.07
Nodes (48): BOTTOM_BAR_ITEMS, CREATE_REVIEW_ITEM, HOME_ITEM, NAVBAR_LINKS, PROFILE_ITEM, SEARCH_ITEM, SETTINGS_PATH, EMPTY (+40 more)

### Community 9 - "SettingsSections.tsx"
Cohesion: 0.08
Nodes (41): 10.1 Pantallas de Figma, 12.4 Decisiones de Implementación, errorMessage(), useSpotifyLink(), link(), unlink(), parseSpotifyLinkResult(), spotifyLinkMessage() (+33 more)

### Community 10 - "PlayerProvider.tsx"
Cohesion: 0.19
Nodes (12): App(), router, PlayerContext, notice(), noticeFor(), NOTICES, PlayerProvider(), sleep() (+4 more)

### Community 11 - "StarRatingInput"
Cohesion: 0.32
Nodes (5): 8.4 Decisiones de Implementación, fillWidth(), StarRatingInput(), StarRatingInputProps, valueAt()

### Community 12 - "cn"
Cohesion: 0.06
Nodes (49): 11.2 Reproductor (SDK y MiniPlayer), 2.3 Tokens de Diseño y Temas, PlayerContextValue, usePlayer(), useOpenSongPage(), open(), formatPlaybackTime(), INITIAL_VOLUME (+41 more)

### Community 13 - "MusicCard"
Cohesion: 0.16
Nodes (14): 4.10.1 Decisiones del propietario, 4.10.3 Estructura, 4.10.4 Feed: paginación y estados, 4.10.6 Limitaciones Conocidas, 4.10.7 Verificación (2026-11-19), 4.10 Inicio con el backend (2026-11-19), 4.4 Sesión: renovación del access token, 4.5 Decisiones de Implementación (+6 more)

### Community 14 - "authContext.ts"
Cohesion: 0.16
Nodes (23): 1. Contratos vigentes del backend, AuthContext, AuthContextValue, AuthStatus, authApi, sessionStorageAdapter, AuthResponse, ChangePasswordRequest (+15 more)

### Community 15 - "react"
Cohesion: 0.14
Nodes (19): react, ConfirmEmailState, useConfirmEmailController(), useEmailLinkToken(), INITIAL_VALUES, ResetPasswordStatus, useVerifyEmailController(), VerifyEmailState (+11 more)

### Community 16 - "auth.validation.ts"
Cohesion: 0.09
Nodes (39): 10.4 Decisiones de Implementación, INITIAL_VALUES, useLoginController(), handleSubmit(), INITIAL_VALUES, toRegisterRequest(), useRegisterController(), handleSubmit() (+31 more)

### Community 17 - "DetailParts.tsx"
Cohesion: 0.14
Nodes (18): 12.1 Pantallas de Figma, 7.1 Pantallas de Figma, RatingBand, ratingBands(), STARS, CommunityRating(), Crumb, MusicActionsProps (+10 more)

### Community 18 - "connectEngine.ts"
Cohesion: 0.18
Nodes (12): HANDHELD, spotifyApi, spotifyLinkApi, LINK_ERROR_REASONS, SPOTIFY_LINK_MESSAGES, SpotifyAccessToken, SpotifyAuthorizeUrl, SpotifyCurrentPlayback (+4 more)

### Community 19 - "useSearchController.ts"
Cohesion: 0.20
Nodes (12): MAX_QUERY_LENGTH, Outcome, SearchController, SearchState, AlbumRating, SEARCH_KIND_PARAM, SearchKind, SearchResults (+4 more)

### Community 20 - "compilerOptions"
Cohesion: 0.10
Nodes (20): compilerOptions, allowArbitraryExtensions, allowImportingTsExtensions, erasableSyntaxOnly, jsx, lib, module, moduleDetection (+12 more)

### Community 21 - "useWriteReviewController.ts"
Cohesion: 0.05
Nodes (52): 10. Plantilla para nuevas solicitudes, 11. Historial de cambios, 2. Módulo: Autenticación (Iniciar sesión / Registrarse), 3. Módulo: Inicio, 4. Módulo: Buscador, 5. Módulo: Cuenta y Configuración, 7. Módulo: Fichas (Canción, Álbum, Artista) y Calificaciones, 8. Módulo: Landing (sin sesión) (+44 more)

### Community 22 - "SearchPage.tsx"
Cohesion: 0.33
Nodes (6): loadMusic(), loadPeople(), useSearchRecommendations(), useUserSearch(), SearchHeader(), SearchPage()

### Community 24 - "useForgotPasswordController.ts"
Cohesion: 0.29
Nodes (8): INITIAL_VALUES, useForgotPasswordController(), handleSubmit(), resend(), send(), ForgotPasswordFormValues, looksLikeEmail(), validateForgotPassword()

### Community 25 - "NavbarSearch.tsx"
Cohesion: 0.29
Nodes (8): SEARCH_PATH, Suggestion, NavbarSearch(), choose(), goToSearch(), handleKeyDown(), SuggestionOption(), SuggestionOptionProps

### Community 26 - "compilerOptions"
Cohesion: 0.11
Nodes (17): compilerOptions, allowImportingTsExtensions, erasableSyntaxOnly, lib, module, moduleDetection, noEmit, noFallthroughCasesInSwitch (+9 more)

### Community 27 - "SpotifyError"
Cohesion: 0.29
Nodes (6): createSdkEngine(), prepare(), toSnapshot(), command(), SpotifyError, loadSpotifySdk()

### Community 28 - "7. Módulo 5: Fichas del catálogo (Canción, Álbum, Artista)"
Cohesion: 0.29
Nodes (7): 7.3 Catálogo en cascada (`music/services/catalogService.ts`), 7.4 Carga de datos: `useLoad`, 7.5 Contrato con el Backend, 7.6 Accesibilidad, 7.7 Limitaciones Conocidas, 7.8 Verificación (2026-11-06), 7. Módulo 5: Fichas del catálogo (Canción, Álbum, Artista)

### Community 29 - "NoDeviceError"
Cohesion: 0.38
Nodes (6): createConnectEngine(), prepare(), send(), pickDevice(), toTarget(), NoDeviceError

### Community 30 - "social.types.ts"
Cohesion: 0.05
Nodes (70): 12.8 Perfil con datos reales (2026-11-19), 4.10.5 Volver a pulsar Inicio, useAuth(), HomeController, loadRecommendations(), loadSuggestions(), useHomeController(), FeedState (+62 more)

### Community 31 - "Junkbox Frontend"
Cohesion: 0.12
Nodes (14): Conexión con el backend, Desde un iPhone (o cualquier teléfono) en la misma red Wi-Fi, Despliegue (Vercel, gratis), Estructura de carpetas, https en desarrollo con mkcert (opcional), Junkbox Frontend, Módulos, Navegadores compatibles (+6 more)

### Community 32 - "sdkEngine.ts"
Cohesion: 0.19
Nodes (12): 11.3 Motores de reproducción y Spotify Connect (2026-11-19), INACTIVE, RETRY_DELAYS_MS, SDK_DEVICE_NAME, PREMIUM_REQUIRED, EngineCallbacks, EngineErrorKind, EngineSnapshot (+4 more)

### Community 33 - "spotifyPlaybackSdk.ts"
Cohesion: 0.33
Nodes (5): ErrorListener, SdkNamespace, SdkPlaybackState, SdkTrack, Window

### Community 34 - "App.tsx"
Cohesion: 0.15
Nodes (13): 10.3 Contrato con el Backend, 10.5 Accesibilidad, 10.6 Limitaciones Conocidas, 10.7 Verificación (2026-11-13), 10. Módulo 8: Configuración, 12.3 Contrato con el Backend, 12.5 Accesibilidad, 12.6 Limitaciones Conocidas (+5 more)

### Community 35 - "searchService.ts"
Cohesion: 0.13
Nodes (22): 4.10.2 Contrato con el Backend, 7.2 Rutas y Estructura, albumPath(), artistPath(), CatalogTargetType, songPath(), loadTarget(), loadMusic() (+14 more)

### Community 37 - "WriteReviewPage.tsx"
Cohesion: 0.21
Nodes (9): 8.2 Rutas y Flujo, ratingLabel(), ComposerSearch(), MAX_LABEL, WAVE, WriteReviewPage(), SuggestionsState, useSearchSuggestions() (+1 more)

### Community 38 - "useSettingsController.ts"
Cohesion: 0.23
Nodes (10): RFC-3339, initialValues(), PASSWORD_RESET_COOLDOWN_SECONDS, ProfileSaveState, usernameCooldownMessage(), useSettingsController(), requestPasswordReset(), saveProfile() (+2 more)

### Community 39 - "8. Módulo 6: Calificaciones y Reseñas"
Cohesion: 0.22
Nodes (10): 8.1 Pantallas de Figma, 8.3 Contrato con el Backend, 8.5 Accesibilidad, 8.6 Limitaciones Conocidas, 8.7 Verificación (2026-11-06, flujo completo en Edge headless con `cesar`), 8.9 Me gusta y Seguir (2026-11-19), 8. Módulo 6: Calificaciones y Reseñas, 6. Módulo: Spotify y Reproductor (+2 more)

### Community 40 - "useRecommendationFrequency.ts"
Cohesion: 0.17
Nodes (17): sentenceCase(), toUserMessage(), Outcome, useDeleteAccount(), close(), confirm(), Choice, initialChoice() (+9 more)

### Community 42 - ".oxlintrc.json"
Cohesion: 0.33
Nodes (5): plugins, rules, react/only-export-components, react/rules-of-hooks, $schema

### Community 43 - "6. Módulo 4: Buscador"
Cohesion: 0.20
Nodes (10): 6.2 Rutas y Estructura, 6.3 Contrato con el Backend, 6.4 Decisiones de Implementación, 6.5 Accesibilidad, 6.6 Limitaciones Conocidas, 6.7 Verificación (2026-11-06), 6.8 Buscador · Usuarios (2026-11-15), 6. Módulo 4: Buscador (+2 more)

### Community 44 - "Guía de Implementación del Frontend de Junkbox"
Cohesion: 0.20
Nodes (10): 11.1 Vinculación con Spotify (backend, SPOT-01), 11. Módulo 9: Spotify y Reproductor, 13. Verificación, 1. Contexto y Decisiones Globales, 5.1 Menú de cuenta (`shared/layout/AccountMenu.tsx`), 5.2 Avatar por defecto, 5.4 Verificación (2026-11-06), 5. Módulo 3: Cuenta (menú, avatar y documentos legales) (+2 more)

### Community 46 - "LandingPage.tsx"
Cohesion: 0.19
Nodes (18): 9.3 Portadas, EASTER_EGG_COVER, EASTER_EGG_NUMBER, EASTER_EGG_RANGE, LANDING_COVERS, LandingCover, pickRandomCovers(), chunk() (+10 more)

### Community 51 - "9. Módulo 7: Landing (usuarios sin sesión)"
Cohesion: 0.33
Nodes (6): 9.1 Diseño, 9.4 Decisiones de Implementación, 9.5 Accesibilidad, 9.6 Limitaciones Conocidas, 9.7 Verificación (2026-11-11; ajuste del 2026-11-13 al final), 9. Módulo 7: Landing (usuarios sin sesión)

## Knowledge Gaps
- **2 isolated node(s):** `RFC-3339`, `RFC-3339`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 324 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `react` to `AlbumPage.tsx`, `router.tsx`, `useEmailChange.ts`, `catalogLoaders.ts`, `SearchResultsView.tsx`, `package.json`, `CommentThread.tsx`, `ConnectionsPage.tsx`, `SettingsSections.tsx`, `PlayerProvider.tsx`, `StarRatingInput`, `cn`, `authContext.ts`, `auth.validation.ts`, `DetailParts.tsx`, `useSearchController.ts`, `useWriteReviewController.ts`, `useForgotPasswordController.ts`, `NavbarSearch.tsx`, `social.types.ts`, `WriteReviewPage.tsx`, `useSettingsController.ts`, `useRecommendationFrequency.ts`, `LandingPage.tsx`?**
  _High betweenness centrality (0.180) - this node is a cross-community bridge._
- **Are the 4 inferred relationships involving `MaskIcon()` (e.g. with `10.4 Decisiones de Implementación` and `12.4 Decisiones de Implementación`) actually correct?**
  _`MaskIcon()` has 4 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-3339`, `RFC-3339` to the rest of the system?**
  _2 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `router.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.0658454647256439 - nodes in this community are weakly interconnected._
- **Why does `react-router` connect `router.tsx` to `AlbumPage.tsx`, `SearchResultsView.tsx`, `14. Historial`, `package.json`, `CommentThread.tsx`, `ConnectionsPage.tsx`, `SettingsSections.tsx`, `PlayerProvider.tsx`, `cn`, `LandingPage.tsx`, `react`, `auth.validation.ts`, `DetailParts.tsx`, `useSearchController.ts`, `useWriteReviewController.ts`, `NavbarSearch.tsx`, `social.types.ts`?**
  _High betweenness centrality (0.075) - this node is a cross-community bridge._
- **Should `useEmailChange.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.12987012987012986 - nodes in this community are weakly interconnected._
- **Why does `cn()` connect `cn` to `AlbumPage.tsx`, `router.tsx`, `SearchResultsView.tsx`, `WriteReviewPage.tsx`, `14. Historial`, `CommentThread.tsx`, `ConnectionsPage.tsx`, `8. Módulo 6: Calificaciones y Reseñas`, `SettingsSections.tsx`, `LandingPage.tsx`, `DetailParts.tsx`, `useSearchController.ts`, `SearchPage.tsx`, `NavbarSearch.tsx`?**
  _High betweenness centrality (0.064) - this node is a cross-community bridge._
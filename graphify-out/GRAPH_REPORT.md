# Graph Report - FrontEnd  (2026-12-09)

## Corpus Check
- 181 files · ~107,997 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 3 file(s) not represented in the graph (top: .example 1, (none) 1, .css 1)

## Summary
- 1183 nodes · 3821 edges · 57 communities (54 shown, 3 thin omitted)
- Extraction: 91% EXTRACTED · 9% INFERRED · 0% AMBIGUOUS · INFERRED: 329 edges (avg confidence: 0.93)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `64d508be`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- AlbumPage.tsx
- router.tsx
- CommentThread.tsx
- catalogLoaders.ts
- cn.ts
- 14. Historial
- package.json
- ReviewCard
- ProfilePage.tsx
- SettingsSections.tsx
- spotifyAuthService.ts
- sdkEngine.ts
- cn
- MusicCard
- react
- authContext.ts
- auth.validation.ts
- spotifyTokenVault.ts
- UserSearchResults.tsx
- useSearchController.ts
- compilerOptions
- Solicitudes al Backend de Junkbox
- playerContext.ts
- useWriteReviewController.ts
- review.types.ts
- AppLayout.tsx
- compilerOptions
- ThemeToggle.tsx
- NavbarSearch
- PlayerProvider.tsx
- social.types.ts
- Junkbox Frontend
- connectEngine.ts
- SdkPlayer
- App.tsx
- searchService.ts
- SpotifyError
- WriteReviewPage.tsx
- useSettingsController.ts
- 8. Módulo 6: Calificaciones y Reseñas
- useRecommendationFrequency.ts
- ConnectionsPage.tsx
- .oxlintrc.json
- SearchPage.tsx
- Guía de Implementación del Frontend de Junkbox
- tsconfig.json
- LandingPage.tsx
- CoverWall.tsx
- 12. Módulo 10: Perfil
- 4.10 Inicio con el backend (2026-11-19)
- 7. Módulo 5: Fichas del catálogo (Canción, Álbum, Artista)
- 9. Módulo 7: Landing (usuarios sin sesión)
- 7. Módulo: Fichas (Canción, Álbum, Artista) y Calificaciones
- StarRatingInput
- SpotifyCallbackPage.tsx
- 10. Módulo 8: Configuración
- vercel.json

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
- `3.3 Contrato con el Backend` --references--> `UserProfile`  [INFERRED]
  implementacion.md → src/features/auth/models/auth.types.ts
- `3.9 Verificación del Módulo (2026-11-02)` --references--> `UserProfile`  [INFERRED]
  implementacion.md → src/features/auth/models/auth.types.ts
- `2.1 Stack y Herramientas` --references--> `useLoad()`  [INFERRED]
  implementacion.md → src/features/catalog/controllers/useLoad.ts

## Import Cycles
- None detected.

## Communities (57 total, 3 thin omitted)

### Community 0 - "AlbumPage.tsx"
Cohesion: 0.09
Nodes (68): 2.2 Arquitectura MVC por Capas, 7.2 Rutas y Estructura, PROF-04 · "Suena mucho por aquí", loadAlbum(), loadArtist(), loadDiscography(), loadMyRating(), loadReviews() (+60 more)

### Community 1 - "router.tsx"
Cohesion: 0.06
Nodes (65): 2.6 Componentes Compartidos, 3.10 Recuperación de Contraseña y Verificación de Correo (2026-11-06), 3.1 Pantallas de Figma, 3.2 Rutas y Flujo, 3.3 Contrato con el Backend, 3.4 Validación en el Cliente, 3.6 Decisiones de Implementación, 3.7 Accesibilidad (+57 more)

### Community 2 - "CommentThread.tsx"
Cohesion: 0.16
Nodes (23): ArtistReviewCard(), MusicPreview, reviewsLabel(), userProfilePath(), useReviewDetailController(), COMMENT_MAX_LENGTH, publishedLabel(), reviewPath() (+15 more)

### Community 3 - "catalogLoaders.ts"
Cohesion: 0.21
Nodes (16): 6.9 Buscador con datos reales (2026-11-28), PLAY-01 · Vista previa de 30 s, AlbumData, SongData, musicApi, Album, AlbumDetail, Artist (+8 more)

### Community 4 - "cn.ts"
Cohesion: 0.14
Nodes (12): AccountIdentity(), AccountMenuProps, AccountSummary, BottomBarProps, NavbarProps, NavigationItem, NavTarget(), NavTargetProps (+4 more)

### Community 5 - "14. Historial"
Cohesion: 0.35
Nodes (12): 10.2 Rutas y Estructura, 12.2 Rutas y Estructura, 14. Historial, 4.2 Rutas y Estructura, 8.8 Reseña Completa y comentarios (2026-11-15), 9.2 Rutas, AppLayout(), HomeRoute() (+4 more)

### Community 6 - "package.json"
Cohesion: 0.07
Nodes (37): dependencies, react@^19.3.1, react-dom@^19.3.1, react-router@^8.5.1, tailwindcss@^4.3.3, @tailwindcss/vite@^4.3.3, devDependencies, oxlint@^1.89.0 (+29 more)

### Community 7 - "ReviewCard"
Cohesion: 0.14
Nodes (20): 12.4 Decisiones de Implementación, 2.4 Recursos Gráficos de Figma, 7.1 Pantallas de Figma, 9. Módulo: Perfil, PROF-01 · Listar mis reseñas, PROF-02 · Listar mis calificaciones (historial), PROF-03 · Estadísticas del perfil, FollowButton() (+12 more)

### Community 8 - "ProfilePage.tsx"
Cohesion: 0.17
Nodes (16): EMPTY_SUMMARY, loadProfile(), useProfileController(), CONNECTIONS_SEGMENT, ConnectionsTab, memberSince(), PROFILE_PATH, PROFILE_TAB_PARAM (+8 more)

### Community 9 - "SettingsSections.tsx"
Cohesion: 0.10
Nodes (32): 10.1 Pantallas de Figma, useSpotifyLink(), link(), useEmailChange(), usePasswordChange(), PreviewState, SaveState, useProfilePhoto() (+24 more)

### Community 10 - "spotifyAuthService.ts"
Cohesion: 0.16
Nodes (14): PREMIUM_REQUIRED, spotifyApi, isSecureLinkOrigin(), SPOTIFY_CLIENT_ID, SPOTIFY_SCOPES, SpotifyCurrentPlayback, SpotifyDevice, spotifyLinkOrigin() (+6 more)

### Community 11 - "sdkEngine.ts"
Cohesion: 0.16
Nodes (13): createSdkEngine(), prepare(), INACTIVE, RETRY_DELAYS_MS, SDK_DEVICE_NAME, toSnapshot(), ErrorListener, loadSpotifySdk() (+5 more)

### Community 12 - "cn"
Cohesion: 0.27
Nodes (18): usePlayer(), formatPlaybackTime(), Artwork(), CloseButton(), MiniPlayer(), NowPlaying(), FinishButton(), ICON_BUTTON (+10 more)

### Community 13 - "MusicCard"
Cohesion: 0.12
Nodes (13): 4.1 Pantallas de Figma, 4.4 Sesión: renovación del access token, 4.5 Decisiones de Implementación, 4.6 Accesibilidad, 4.7 Limitaciones Conocidas, 4.8 Verificación del Módulo (2026-11-04), 4.9 Datos de prueba y contenido al azar (2026-11-15), 4. Módulo 2: Inicio (+5 more)

### Community 14 - "react"
Cohesion: 0.13
Nodes (23): react, AuthContext, AuthContextValue, AuthStatus, useAuth(), ConfirmEmailState, useConfirmEmailController(), useEmailLinkToken() (+15 more)

### Community 15 - "authContext.ts"
Cohesion: 0.09
Nodes (33): 1. Contratos vigentes del backend, authApi, sessionStorageAdapter, AuthResponse, ChangePasswordRequest, ConfirmEmailChangeRequest, ForgotPasswordRequest, LoginRequest (+25 more)

### Community 16 - "auth.validation.ts"
Cohesion: 0.08
Nodes (40): 10.4 Decisiones de Implementación, INITIAL_VALUES, useForgotPasswordController(), handleSubmit(), resend(), send(), INITIAL_VALUES, useLoginController() (+32 more)

### Community 17 - "spotifyTokenVault.ts"
Cohesion: 0.33
Nodes (3): getKey(), openDb(), spotifyTokenVault

### Community 18 - "UserSearchResults.tsx"
Cohesion: 0.22
Nodes (15): UserSearchState, CardSkeletons(), followersLabel(), UserResultCard(), UserSearchResults(), followKey(), likeKey(), LikeState (+7 more)

### Community 19 - "useSearchController.ts"
Cohesion: 0.13
Nodes (19): MAX_QUERY_LENGTH, Outcome, SearchController, SearchState, AlbumRating, AlbumResult, ArtistResult, kindFromParam() (+11 more)

### Community 20 - "compilerOptions"
Cohesion: 0.10
Nodes (20): compilerOptions, allowArbitraryExtensions, allowImportingTsExtensions, erasableSyntaxOnly, jsx, lib, module, moduleDetection (+12 more)

### Community 21 - "Solicitudes al Backend de Junkbox"
Cohesion: 0.12
Nodes (15): 10. Plantilla para nuevas solicitudes, 11. Historial de cambios, 2. Módulo: Autenticación (Iniciar sesión / Registrarse), 3. Módulo: Inicio, 4. Módulo: Buscador, 5. Módulo: Cuenta y Configuración, 8. Módulo: Landing (sin sesión), HOME-07 · Ids de álbum y artista en las recomendaciones (+7 more)

### Community 22 - "playerContext.ts"
Cohesion: 0.33
Nodes (8): 11.2 Reproductor (SDK y MiniPlayer), useOpenSongPage(), open(), INITIAL_VOLUME, NowPlaying, PendingSwitch, normalize(), resolveCatalogSongId()

### Community 23 - "useWriteReviewController.ts"
Cohesion: 0.18
Nodes (16): loadMine(), RemovalKind, ReviewTargetView, useWriteReviewController(), WriteReviewController, ReviewTargetType, isReviewTargetType(), RATING_LABELS (+8 more)

### Community 24 - "review.types.ts"
Cohesion: 0.17
Nodes (15): 8.9 Me gusta y Seguir (2026-11-19), MyContribution, reviewsApi, CreateReviewRequest, RateRequest, Rating, Review, ReviewPage (+7 more)

### Community 25 - "AppLayout.tsx"
Cohesion: 0.20
Nodes (8): BOTTOM_BAR_ITEMS, CREATE_REVIEW_ITEM, HOME_ITEM, NAVBAR_LINKS, PROFILE_ITEM, SEARCH_ITEM, SETTINGS_PATH, SETTINGS_PATH

### Community 26 - "compilerOptions"
Cohesion: 0.11
Nodes (17): compilerOptions, allowImportingTsExtensions, erasableSyntaxOnly, lib, module, moduleDetection, noEmit, noFallthroughCasesInSwitch (+9 more)

### Community 27 - "ThemeToggle.tsx"
Cohesion: 0.28
Nodes (9): 2.3 Tokens de Diseño y Temas, ThemeToggle(), getTheme(), listeners, setTheme(), subscribeTheme(), systemTheme(), Theme (+1 more)

### Community 28 - "NavbarSearch"
Cohesion: 0.18
Nodes (13): 6.1 Pantallas de Figma, 6.2 Rutas y Estructura, 6.3 Contrato con el Backend, 6.4 Decisiones de Implementación, 6.5 Accesibilidad, 6.6 Limitaciones Conocidas, 6.7 Verificación (2026-11-06), 6.8 Buscador · Usuarios (2026-11-15) (+5 more)

### Community 29 - "PlayerProvider.tsx"
Cohesion: 0.16
Nodes (19): 11.3 Motores de reproducción y Spotify Connect (2026-11-19), PlayerContext, PlayerContextValue, notice(), noticeFor(), NOTICES, PlayerProvider(), sleep() (+11 more)

### Community 30 - "social.types.ts"
Cohesion: 0.06
Nodes (63): 12.8 Perfil con datos reales (2026-11-19), LoadState, ReviewsSectionProps, HomeController, loadRecommendations(), loadSuggestions(), useHomeController(), FeedState (+55 more)

### Community 31 - "Junkbox Frontend"
Cohesion: 0.12
Nodes (14): Conexión con el backend, Desde un iPhone (o cualquier teléfono) en la misma red Wi-Fi, Despliegue (Vercel, gratis), Estructura de carpetas, https en desarrollo con mkcert (TEMPORAL, hasta tener hosting), Junkbox Frontend, Módulos, Navegadores compatibles (+6 more)

### Community 32 - "connectEngine.ts"
Cohesion: 0.36
Nodes (7): createConnectEngine(), prepare(), send(), HANDHELD, pickDevice(), toTarget(), NoDeviceError

### Community 34 - "App.tsx"
Cohesion: 0.24
Nodes (7): 12.3 Contrato con el Backend, 3.5 Sesión y Tokens, 4.3 Contrato con el Backend, App(), router, AuthProvider(), rootElement

### Community 35 - "searchService.ts"
Cohesion: 0.24
Nodes (7): ALBUM_KINDS, Limits, normalize(), PAGE_LIMITS, relevance(), SUGGESTION_LIMITS, suggestionScore()

### Community 36 - "SpotifyError"
Cohesion: 0.40
Nodes (3): command(), SpotifyError, tokenRequest()

### Community 37 - "WriteReviewPage.tsx"
Cohesion: 0.24
Nodes (10): countCharacters(), ratingLabel(), ComposerSearch(), MAX_LABEL, SelectedMusicPreview(), WAVE, WriteReviewPage(), useSearchSuggestions() (+2 more)

### Community 38 - "useSettingsController.ts"
Cohesion: 0.16
Nodes (17): sentenceCase(), toUserMessage(), useDeleteAccount(), close(), confirm(), persist(), persist(), initialValues() (+9 more)

### Community 39 - "8. Módulo 6: Calificaciones y Reseñas"
Cohesion: 0.18
Nodes (12): 8.1 Pantallas de Figma, 8.2 Rutas y Flujo, 8.3 Contrato con el Backend, 8.4 Decisiones de Implementación, 8.5 Accesibilidad, 8.6 Limitaciones Conocidas, 8.7 Verificación (2026-11-06, flujo completo en Edge headless con `cesar`), 8. Módulo 6: Calificaciones y Reseñas (+4 more)

### Community 40 - "useRecommendationFrequency.ts"
Cohesion: 0.17
Nodes (17): EMAIL_MAX_LENGTH, EMAIL_PATTERN, USERNAME_PATTERN, Choice, initialChoice(), legacyStorageKey(), loadPreferences(), SaveStatus (+9 more)

### Community 41 - "ConnectionsPage.tsx"
Cohesion: 0.15
Nodes (23): 4.10.1 Decisiones del propietario, EMPTY, HomeFeed(), Skeletons(), TABS, connectionsPath(), panelId(), tabId() (+15 more)

### Community 42 - ".oxlintrc.json"
Cohesion: 0.33
Nodes (5): plugins, rules, react/only-export-components, react/rules-of-hooks, $schema

### Community 43 - "SearchPage.tsx"
Cohesion: 0.26
Nodes (8): useSearchController(), loadMusic(), loadPeople(), useSearchRecommendations(), SearchResults, searchService, SearchHeader(), SearchPage()

### Community 44 - "Guía de Implementación del Frontend de Junkbox"
Cohesion: 0.18
Nodes (11): 13. Verificación, 1. Contexto y Decisiones Globales, 2.1 Stack y Herramientas, 2.5 Cliente HTTP y Proxy de Desarrollo, 2. Fundamentos, 5.1 Menú de cuenta (`shared/layout/AccountMenu.tsx`), 5.2 Avatar por defecto, 5.4 Verificación (2026-11-06) (+3 more)

### Community 46 - "LandingPage.tsx"
Cohesion: 0.38
Nodes (8): EASTER_EGG_COVER, EASTER_EGG_NUMBER, EASTER_EGG_RANGE, LANDING_COVERS, LandingCover, pickRandomCovers(), drawCovers(), WallCovers

### Community 47 - "CoverWall.tsx"
Cohesion: 0.31
Nodes (8): chunk(), Cover(), CoverWall(), DESKTOP_MASK, MarqueeRow(), MarqueeRowProps, MOBILE_MASK, MobileCoverWall()

### Community 48 - "12. Módulo 10: Perfil"
Cohesion: 0.29
Nodes (7): 12.1 Pantallas de Figma, 12.5 Accesibilidad, 12.6 Limitaciones Conocidas, 12.7 Verificación (2026-11-15), 12. Módulo 10: Perfil, MusicHeroProps, RatingSummary

### Community 49 - "4.10 Inicio con el backend (2026-11-19)"
Cohesion: 0.29
Nodes (7): 4.10.2 Contrato con el Backend, 4.10.3 Estructura, 4.10.4 Feed: paginación y estados, 4.10.5 Volver a pulsar Inicio, 4.10.6 Limitaciones Conocidas, 4.10.7 Verificación (2026-11-19), 4.10 Inicio con el backend (2026-11-19)

### Community 50 - "7. Módulo 5: Fichas del catálogo (Canción, Álbum, Artista)"
Cohesion: 0.29
Nodes (7): 7.3 Catálogo en cascada (`music/services/catalogService.ts`), 7.4 Carga de datos: `useLoad`, 7.5 Contrato con el Backend, 7.6 Accesibilidad, 7.7 Limitaciones Conocidas, 7.8 Verificación (2026-11-06), 7. Módulo 5: Fichas del catálogo (Canción, Álbum, Artista)

### Community 51 - "9. Módulo 7: Landing (usuarios sin sesión)"
Cohesion: 0.29
Nodes (7): 9.1 Diseño, 9.3 Portadas, 9.4 Decisiones de Implementación, 9.5 Accesibilidad, 9.6 Limitaciones Conocidas, 9.7 Verificación (2026-11-11; ajuste del 2026-11-13 al final), 9. Módulo 7: Landing (usuarios sin sesión)

### Community 52 - "7. Módulo: Fichas (Canción, Álbum, Artista) y Calificaciones"
Cohesion: 0.29
Nodes (7): 7. Módulo: Fichas (Canción, Álbum, Artista) y Calificaciones, ART-01 · Ubicación y oyentes del artista, CAT-01 · Sincronizar la discografía de un artista desde Spotify, LIKE-02 · Me gusta en los comentarios, LIKE-03 · Me gusta en las calificaciones, RATE-01 · Reparto de votos por estrellas, REV-02 · Consultar mi reseña de un objetivo

### Community 53 - "StarRatingInput"
Cohesion: 0.38
Nodes (4): fillWidth(), StarRatingInput(), StarRatingInputProps, valueAt()

### Community 54 - "SpotifyCallbackPage.tsx"
Cohesion: 0.33
Nodes (5): 11.1 Vinculación con Spotify (PKCE), 11. Módulo 9: Spotify y Reproductor, spotifyAuthService, inflight, SpotifyCallbackPage()

### Community 55 - "10. Módulo 8: Configuración"
Cohesion: 0.40
Nodes (5): 10.3 Contrato con el Backend, 10.5 Accesibilidad, 10.6 Limitaciones Conocidas, 10.7 Verificación (2026-11-13), 10. Módulo 8: Configuración

## Knowledge Gaps
- **2 isolated node(s):** `RFC-3339`, `RFC-3339`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 325 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `react` to `AlbumPage.tsx`, `router.tsx`, `CommentThread.tsx`, `cn.ts`, `package.json`, `ReviewCard`, `ProfilePage.tsx`, `SettingsSections.tsx`, `spotifyAuthService.ts`, `cn`, `authContext.ts`, `auth.validation.ts`, `UserSearchResults.tsx`, `useSearchController.ts`, `playerContext.ts`, `useWriteReviewController.ts`, `ThemeToggle.tsx`, `PlayerProvider.tsx`, `social.types.ts`, `App.tsx`, `WriteReviewPage.tsx`, `useSettingsController.ts`, `useRecommendationFrequency.ts`, `ConnectionsPage.tsx`, `LandingPage.tsx`, `CoverWall.tsx`, `StarRatingInput`, `SpotifyCallbackPage.tsx`?**
  _High betweenness centrality (0.170) - this node is a cross-community bridge._
- **Are the 4 inferred relationships involving `MaskIcon()` (e.g. with `10.4 Decisiones de Implementación` and `12.4 Decisiones de Implementación`) actually correct?**
  _`MaskIcon()` has 4 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-3339`, `RFC-3339` to the rest of the system?**
  _2 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `AlbumPage.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.08767709168671478 - nodes in this community are weakly interconnected._
- **Why does `react-router` connect `router.tsx` to `AlbumPage.tsx`, `CommentThread.tsx`, `cn.ts`, `14. Historial`, `package.json`, `ReviewCard`, `ProfilePage.tsx`, `SettingsSections.tsx`, `cn`, `MusicCard`, `react`, `auth.validation.ts`, `UserSearchResults.tsx`, `useSearchController.ts`, `playerContext.ts`, `useWriteReviewController.ts`, `review.types.ts`, `AppLayout.tsx`, `social.types.ts`, `App.tsx`, `ConnectionsPage.tsx`, `LandingPage.tsx`, `SpotifyCallbackPage.tsx`?**
  _High betweenness centrality (0.073) - this node is a cross-community bridge._
- **Should `router.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.06425438596491229 - nodes in this community are weakly interconnected._
- **Why does `cn()` connect `cn` to `AlbumPage.tsx`, `router.tsx`, `CommentThread.tsx`, `cn.ts`, `WriteReviewPage.tsx`, `8. Módulo 6: Calificaciones y Reseñas`, `ReviewCard`, `ConnectionsPage.tsx`, `SettingsSections.tsx`, `SearchPage.tsx`, `MusicCard`, `CoverWall.tsx`, `UserSearchResults.tsx`, `useSearchController.ts`, `ThemeToggle.tsx`, `NavbarSearch`?**
  _High betweenness centrality (0.061) - this node is a cross-community bridge._
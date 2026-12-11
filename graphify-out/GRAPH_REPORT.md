# Graph Report - FrontEnd  (2026-12-10)

## Corpus Check
- 183 files · ~107,352 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 3 file(s) not represented in the graph (top: .example 1, (none) 1, .css 1)

## Summary
- 1183 nodes · 3829 edges · 48 communities (46 shown, 2 thin omitted)
- Extraction: 91% EXTRACTED · 9% INFERRED · 0% AMBIGUOUS · INFERRED: 328 edges (avg confidence: 0.94)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `8a41e698`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- AlbumPage.tsx
- router.tsx
- useEmailChange.ts
- catalogLoaders.ts
- react
- 14. Historial
- package.json
- ReviewCard
- ConnectionsPage.tsx
- SettingsSections.tsx
- Review
- StarRatingInput
- cn
- MusicCard
- authContext.ts
- httpClient.ts
- auth.validation.ts
- ratingBands.ts
- UserSearchResults.tsx
- useSearchController.ts
- compilerOptions
- Solicitudes al Backend de Junkbox
- useSearchRecommendations.ts
- useWriteReviewController.ts
- review.types.ts
- AppLayout.tsx
- compilerOptions
- ThemeToggle.tsx
- playerContext.ts
- social.types.ts
- Junkbox Frontend
- PlayerProvider.tsx
- App.tsx
- searchService.ts
- useResetPasswordController.ts
- WriteReviewPage.tsx
- useSettingsController.ts
- 8. Módulo 6: Calificaciones y Reseñas
- useRecommendationFrequency.ts
- .oxlintrc.json
- UserSearchResults.tsx
- Guía de Implementación del Frontend de Junkbox
- tsconfig.json
- LandingPage.tsx
- 12. Módulo 10: Perfil
- MaskIcon.tsx
- 9. Módulo 7: Landing (usuarios sin sesión)
- vercel.json

## God Nodes (most connected - your core abstractions)
1. `cn()` - 80 edges
2. `react` - 77 edges
3. `useAuth()` - 61 edges
4. `MaskIcon()` - 60 edges
5. `react-router` - 53 edges
6. `toUserMessage()` - 50 edges
7. `FormAlert()` - 37 edges
8. `AlbumPage()` - 31 edges
9. `ApiError` - 29 edges
10. `ArtistPage()` - 29 edges

## Surprising Connections (you probably didn't know these)
- `3.3 Contrato con el Backend` --references--> `UserProfile`  [INFERRED]
  implementacion.md → src/features/auth/models/auth.types.ts
- `3.9 Verificación del Módulo (2026-11-02)` --references--> `UserProfile`  [INFERRED]
  implementacion.md → src/features/auth/models/auth.types.ts
- `LIKE-03 · Me gusta en las calificaciones` --references--> `Rating`  [INFERRED]
  SOLICITUDES_BACKEND.md → src/features/reviews/models/review.types.ts
- `2.1 Stack y Herramientas` --references--> `useLoad()`  [INFERRED]
  implementacion.md → src/features/catalog/controllers/useLoad.ts
- `4.10.3 Estructura` --references--> `useLoad()`  [INFERRED]
  implementacion.md → src/features/catalog/controllers/useLoad.ts

## Import Cycles
- None detected.

## Communities (48 total, 2 thin omitted)

### Community 0 - "AlbumPage.tsx"
Cohesion: 0.07
Nodes (87): 2.2 Arquitectura MVC por Capas, 6.1 Pantallas de Figma, 7.1 Pantallas de Figma, 7.2 Rutas y Estructura, PROF-02 · Listar mis calificaciones (historial), PROF-04 · "Suena mucho por aquí", loadAlbum(), loadArtist() (+79 more)

### Community 1 - "router.tsx"
Cohesion: 0.06
Nodes (71): 2.6 Componentes Compartidos, 3.10 Recuperación de Contraseña y Verificación de Correo (2026-11-06), 3.1 Pantallas de Figma, 3.2 Rutas y Flujo, 3.3 Contrato con el Backend, 3.6 Decisiones de Implementación, 3.7 Accesibilidad, 3.8 Limitaciones Conocidas (+63 more)

### Community 2 - "useEmailChange.ts"
Cohesion: 0.20
Nodes (10): rethrowWrongPassword(), WrongPasswordError, EMPTY, SendState, ServerError, profileApi, RFC-3339, EmailChangeFormValues (+2 more)

### Community 3 - "catalogLoaders.ts"
Cohesion: 0.19
Nodes (17): 6.9 Buscador con datos reales (2026-11-28), PLAY-01 · Vista previa de 30 s, AlbumData, SongData, musicApi, Album, AlbumDetail, Artist (+9 more)

### Community 4 - "react"
Cohesion: 0.12
Nodes (14): react, AccountIdentity(), AccountMenu(), AccountMenuProps, AccountSummary, BottomBarProps, Navbar(), NavbarProps (+6 more)

### Community 5 - "14. Historial"
Cohesion: 0.37
Nodes (12): 10.2 Rutas y Estructura, 12.2 Rutas y Estructura, 14. Historial, 4.2 Rutas y Estructura, 8.8 Reseña Completa y comentarios (2026-11-15), 9.2 Rutas, AppLayout(), HomeRoute() (+4 more)

### Community 6 - "package.json"
Cohesion: 0.07
Nodes (37): dependencies, react@^19.3.1, react-dom@^19.3.1, react-router@^8.5.1, tailwindcss@^4.3.3, @tailwindcss/vite@^4.3.3, devDependencies, oxlint@^1.89.0 (+29 more)

### Community 7 - "ReviewCard"
Cohesion: 0.21
Nodes (9): 2.1 Stack y Herramientas, 2.4 Recursos Gráficos de Figma, 2. Fundamentos, AuthorLink(), commentsLabel(), LikeControl, likesLabel(), ReviewCard() (+1 more)

### Community 8 - "ConnectionsPage.tsx"
Cohesion: 0.06
Nodes (62): 12.4 Decisiones de Implementación, 4.10.1 Decisiones del propietario, CommunitySuggestion(), SuggestedUser(), EMPTY, HomeFeed(), Skeletons(), TABS (+54 more)

### Community 9 - "SettingsSections.tsx"
Cohesion: 0.10
Nodes (33): 10.1 Pantallas de Figma, validateChangePassword(), useEmailChange(), usePasswordChange(), persist(), PreviewState, SaveState, useProfilePhoto() (+25 more)

### Community 10 - "Review"
Cohesion: 0.25
Nodes (8): 11. Historial de cambios, 9. Módulo: Perfil, PROF-01 · Listar mis reseñas, PROF-03 · Estadísticas del perfil, MyContribution, Review, ReviewDetail, SocialReviewCardProps

### Community 11 - "StarRatingInput"
Cohesion: 0.38
Nodes (4): fillWidth(), StarRatingInput(), StarRatingInputProps, valueAt()

### Community 12 - "cn"
Cohesion: 0.29
Nodes (17): usePlayer(), formatPlaybackTime(), Artwork(), CloseButton(), MiniPlayer(), NowPlaying(), FinishButton(), ICON_BUTTON (+9 more)

### Community 13 - "MusicCard"
Cohesion: 0.15
Nodes (16): 4.10.2 Contrato con el Backend, 4.10.3 Estructura, 4.10.4 Feed: paginación y estados, 4.10.5 Volver a pulsar Inicio, 4.10.6 Limitaciones Conocidas, 4.10.7 Verificación (2026-11-19), 4.10 Inicio con el backend (2026-11-19), 4.1 Pantallas de Figma (+8 more)

### Community 14 - "authContext.ts"
Cohesion: 0.17
Nodes (22): 1. Contratos vigentes del backend, AuthContext, AuthContextValue, AuthStatus, authApi, sessionStorageAdapter, AuthResponse, ChangePasswordRequest (+14 more)

### Community 15 - "httpClient.ts"
Cohesion: 0.09
Nodes (27): 11.1 Vinculación con Spotify (backend, SPOT-01), 11. Módulo 9: Spotify y Reproductor, 2.5 Cliente HTTP y Proxy de Desarrollo, 4.4 Sesión: renovación del access token, ChangePasswordFormValues, authService, refreshSession(), errorMessage() (+19 more)

### Community 16 - "auth.validation.ts"
Cohesion: 0.10
Nodes (33): 10.4 Decisiones de Implementación, 3.4 Validación en el Cliente, INITIAL_VALUES, useForgotPasswordController(), handleSubmit(), resend(), send(), INITIAL_VALUES (+25 more)

### Community 17 - "ratingBands.ts"
Cohesion: 0.50
Nodes (3): RatingBand, STARS, RatingKey

### Community 18 - "UserSearchResults.tsx"
Cohesion: 0.40
Nodes (8): followKey(), likeKey(), LikeState, SocialContext, SocialContextValue, emptyStore(), SocialProvider(), SocialStore

### Community 19 - "useSearchController.ts"
Cohesion: 0.16
Nodes (17): MAX_QUERY_LENGTH, Outcome, SearchController, SearchState, SuggestionsState, AlbumRating, kindFromParam(), SEARCH_KIND_PARAM (+9 more)

### Community 20 - "compilerOptions"
Cohesion: 0.10
Nodes (20): compilerOptions, allowArbitraryExtensions, allowImportingTsExtensions, erasableSyntaxOnly, jsx, lib, module, moduleDetection (+12 more)

### Community 21 - "Solicitudes al Backend de Junkbox"
Cohesion: 0.10
Nodes (20): 10. Plantilla para nuevas solicitudes, 2. Módulo: Autenticación (Iniciar sesión / Registrarse), 3. Módulo: Inicio, 4. Módulo: Buscador, 5. Módulo: Cuenta y Configuración, 7. Módulo: Fichas (Canción, Álbum, Artista) y Calificaciones, 8. Módulo: Landing (sin sesión), ART-01 · Ubicación y oyentes del artista (+12 more)

### Community 22 - "useSearchRecommendations.ts"
Cohesion: 0.83
Nodes (3): loadMusic(), loadPeople(), useSearchRecommendations()

### Community 23 - "useWriteReviewController.ts"
Cohesion: 0.19
Nodes (14): loadMine(), RemovalKind, useWriteReviewController(), WriteReviewController, isReviewTargetType(), RATING_LABELS, RATING_MAX, RATING_STEP (+6 more)

### Community 24 - "review.types.ts"
Cohesion: 0.24
Nodes (9): reviewsApi, CreateReviewRequest, RateRequest, Rating, ReviewPage, ReviewTarget, ReviewTargetSummary, ReviewTargetType (+1 more)

### Community 25 - "AppLayout.tsx"
Cohesion: 0.15
Nodes (12): BOTTOM_BAR_ITEMS, CREATE_REVIEW_ITEM, HOME_ITEM, NAVBAR_LINKS, PROFILE_ITEM, SEARCH_ITEM, SETTINGS_PATH, NavbarSearch() (+4 more)

### Community 26 - "compilerOptions"
Cohesion: 0.11
Nodes (17): compilerOptions, allowImportingTsExtensions, erasableSyntaxOnly, lib, module, moduleDetection, noEmit, noFallthroughCasesInSwitch (+9 more)

### Community 27 - "ThemeToggle.tsx"
Cohesion: 0.28
Nodes (9): 2.3 Tokens de Diseño y Temas, ThemeToggle(), getTheme(), listeners, setTheme(), subscribeTheme(), systemTheme(), Theme (+1 more)

### Community 29 - "playerContext.ts"
Cohesion: 0.24
Nodes (8): 11.2 Reproductor (SDK y MiniPlayer), PlayerContextValue, useOpenSongPage(), open(), INITIAL_VOLUME, PendingSwitch, PlayerState, resolveCatalogSongId()

### Community 30 - "social.types.ts"
Cohesion: 0.06
Nodes (64): 12.8 Perfil con datos reales (2026-11-19), LoadState, ReviewsSectionProps, HomeController, loadRecommendations(), loadSuggestions(), useHomeController(), FeedState (+56 more)

### Community 31 - "Junkbox Frontend"
Cohesion: 0.12
Nodes (14): Conexión con el backend, Desde un iPhone (o cualquier teléfono) en la misma red Wi-Fi, Despliegue (Vercel, gratis), Estructura de carpetas, https en desarrollo con mkcert (opcional), Junkbox Frontend, Módulos, Navegadores compatibles (+6 more)

### Community 32 - "PlayerProvider.tsx"
Cohesion: 0.05
Nodes (49): 11.3 Motores de reproducción y Spotify Connect (2026-11-19), PlayerContext, notice(), noticeFor(), NOTICES, PlayerProvider(), sleep(), createConnectEngine() (+41 more)

### Community 34 - "App.tsx"
Cohesion: 0.15
Nodes (12): 10.3 Contrato con el Backend, 10.5 Accesibilidad, 10.6 Limitaciones Conocidas, 10.7 Verificación (2026-11-13), 10. Módulo 8: Configuración, 12.3 Contrato con el Backend, 3.5 Sesión y Tokens, 4.3 Contrato con el Backend (+4 more)

### Community 35 - "searchService.ts"
Cohesion: 0.18
Nodes (10): AlbumResult, ArtistResult, SongResult, ALBUM_KINDS, Limits, normalize(), PAGE_LIMITS, relevance() (+2 more)

### Community 36 - "useResetPasswordController.ts"
Cohesion: 0.13
Nodes (20): ConfirmEmailState, useConfirmEmailController(), useEmailLinkToken(), INITIAL_VALUES, useLoginController(), handleSubmit(), INITIAL_VALUES, ResetPasswordStatus (+12 more)

### Community 37 - "WriteReviewPage.tsx"
Cohesion: 0.27
Nodes (9): ReviewTargetView, countCharacters(), ratingLabel(), ComposerSearch(), MAX_LABEL, SelectedMusicPreview(), WAVE, WriteReviewPage() (+1 more)

### Community 38 - "useSettingsController.ts"
Cohesion: 0.23
Nodes (10): RFC-3339, initialValues(), PASSWORD_RESET_COOLDOWN_SECONDS, ProfileSaveState, usernameCooldownMessage(), useSettingsController(), requestPasswordReset(), saveProfile() (+2 more)

### Community 39 - "8. Módulo 6: Calificaciones y Reseñas"
Cohesion: 0.18
Nodes (12): 8.1 Pantallas de Figma, 8.2 Rutas y Flujo, 8.3 Contrato con el Backend, 8.4 Decisiones de Implementación, 8.5 Accesibilidad, 8.6 Limitaciones Conocidas, 8.7 Verificación (2026-11-06, flujo completo en Edge headless con `cesar`), 8.9 Me gusta y Seguir (2026-11-19) (+4 more)

### Community 40 - "useRecommendationFrequency.ts"
Cohesion: 0.21
Nodes (14): toUserMessage(), persist(), Choice, initialChoice(), legacyStorageKey(), loadPreferences(), SaveStatus, useRecommendationFrequency() (+6 more)

### Community 42 - ".oxlintrc.json"
Cohesion: 0.33
Nodes (5): plugins, rules, react/only-export-components, react/rules-of-hooks, $schema

### Community 43 - "UserSearchResults.tsx"
Cohesion: 0.15
Nodes (18): 6.2 Rutas y Estructura, 6.3 Contrato con el Backend, 6.4 Decisiones de Implementación, 6.5 Accesibilidad, 6.6 Limitaciones Conocidas, 6.7 Verificación (2026-11-06), 6.8 Buscador · Usuarios (2026-11-15), 6. Módulo 4: Buscador (+10 more)

### Community 44 - "Guía de Implementación del Frontend de Junkbox"
Cohesion: 0.13
Nodes (15): 13. Verificación, 1. Contexto y Decisiones Globales, 5.1 Menú de cuenta (`shared/layout/AccountMenu.tsx`), 5.2 Avatar por defecto, 5.4 Verificación (2026-11-06), 5. Módulo 3: Cuenta (menú, avatar y documentos legales), 7.3 Catálogo en cascada (`music/services/catalogService.ts`), 7.4 Carga de datos: `useLoad` (+7 more)

### Community 46 - "LandingPage.tsx"
Cohesion: 0.19
Nodes (18): 9.3 Portadas, EASTER_EGG_COVER, EASTER_EGG_NUMBER, EASTER_EGG_RANGE, LANDING_COVERS, LandingCover, pickRandomCovers(), chunk() (+10 more)

### Community 48 - "12. Módulo 10: Perfil"
Cohesion: 0.29
Nodes (7): 12.1 Pantallas de Figma, 12.5 Accesibilidad, 12.6 Limitaciones Conocidas, 12.7 Verificación (2026-11-15), 12. Módulo 10: Perfil, MusicHeroProps, RatingSummary

### Community 49 - "MaskIcon.tsx"
Cohesion: 0.22
Nodes (3): FieldInputBoxProps, MaskIconProps, MusicCardProps

### Community 51 - "9. Módulo 7: Landing (usuarios sin sesión)"
Cohesion: 0.33
Nodes (6): 9.1 Diseño, 9.4 Decisiones de Implementación, 9.5 Accesibilidad, 9.6 Limitaciones Conocidas, 9.7 Verificación (2026-11-11; ajuste del 2026-11-13 al final), 9. Módulo 7: Landing (usuarios sin sesión)

## Knowledge Gaps
- **2 isolated node(s):** `RFC-3339`, `RFC-3339`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 324 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **2 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `react` to `AlbumPage.tsx`, `router.tsx`, `useEmailChange.ts`, `package.json`, `ReviewCard`, `ConnectionsPage.tsx`, `SettingsSections.tsx`, `StarRatingInput`, `cn`, `authContext.ts`, `httpClient.ts`, `auth.validation.ts`, `UserSearchResults.tsx`, `useSearchController.ts`, `useWriteReviewController.ts`, `ThemeToggle.tsx`, `playerContext.ts`, `social.types.ts`, `PlayerProvider.tsx`, `App.tsx`, `useResetPasswordController.ts`, `WriteReviewPage.tsx`, `useSettingsController.ts`, `useRecommendationFrequency.ts`, `UserSearchResults.tsx`, `LandingPage.tsx`, `MaskIcon.tsx`?**
  _High betweenness centrality (0.162) - this node is a cross-community bridge._
- **Are the 4 inferred relationships involving `MaskIcon()` (e.g. with `10.4 Decisiones de Implementación` and `12.4 Decisiones de Implementación`) actually correct?**
  _`MaskIcon()` has 4 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-3339`, `RFC-3339` to the rest of the system?**
  _2 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `AlbumPage.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.06637168141592921 - nodes in this community are weakly interconnected._
- **Why does `react-router` connect `router.tsx` to `AlbumPage.tsx`, `react`, `14. Historial`, `package.json`, `ReviewCard`, `ConnectionsPage.tsx`, `SettingsSections.tsx`, `cn`, `httpClient.ts`, `auth.validation.ts`, `useSearchController.ts`, `useWriteReviewController.ts`, `AppLayout.tsx`, `playerContext.ts`, `social.types.ts`, `App.tsx`, `useResetPasswordController.ts`, `UserSearchResults.tsx`, `LandingPage.tsx`, `MaskIcon.tsx`?**
  _High betweenness centrality (0.081) - this node is a cross-community bridge._
- **Should `router.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.05695970695970696 - nodes in this community are weakly interconnected._
- **Why does `useAuth()` connect `14. Historial` to `AlbumPage.tsx`, `router.tsx`, `useEmailChange.ts`, `ConnectionsPage.tsx`, `SettingsSections.tsx`, `authContext.ts`, `httpClient.ts`, `auth.validation.ts`, `UserSearchResults.tsx`, `useSearchController.ts`, `useWriteReviewController.ts`, `AppLayout.tsx`, `social.types.ts`, `PlayerProvider.tsx`, `useResetPasswordController.ts`, `WriteReviewPage.tsx`, `useSettingsController.ts`, `useRecommendationFrequency.ts`, `UserSearchResults.tsx`?**
  _High betweenness centrality (0.059) - this node is a cross-community bridge._
import { FormAlert } from '../../../shared/ui/FormAlert'
import { SecondaryButton } from '../../../shared/ui/SecondaryButton'
import { useSearchController } from '../controllers/useSearchController'
import { useSearchRecommendations } from '../controllers/useSearchRecommendations'
import { useUserSearch } from '../controllers/useUserSearch'
import { SearchHeader } from './SearchHeader'
import { SearchResultsView } from './SearchResultsView'
import { UserSearchResults } from './UserSearchResults'

/**
 * Buscador · Música. Figma: móvil 14244:50703 (claro) / 14263:21885 (oscuro),
 * escritorio 14244:50815 (claro) / 14263:22014 (oscuro).
 * Endpoint: GET /api/v1/music/search (track, album y artist en paralelo).
 * Móvil: márgenes 16, arriba 12. Escritorio: márgenes 80, arriba 32, separación 24.
 * Los estados inicial, cargando, vacío y error no están en Figma (textos propios).
 * Usuarios: Figma 14244:50943 / 14244:51045, con GET /users/search desde el 2026-11-28 (§6.9).
 * Las estrellas de cada resultado salen de `ratings` (SEARCH-03).
 * Sin consulta muestra recomendaciones: música de GET /home y personas de GET /users/suggestions.
 */
export function SearchPage() {
  const { input, query, kind, selectKind, state, handleChange, handleSubmit, clear, retry } = useSearchController()
  const users = useUserSearch(kind === 'users' ? query : '')
  const recommendations = useSearchRecommendations(query, kind)
  const music = recommendations.music.status === 'ready' ? recommendations.music.data : null
  const hasMusic = music !== null && music.songs.length + music.albums.length + music.artists.length > 0

  return (
    <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-3 px-4 pt-3 pb-4 md:gap-6 md:px-8 md:pt-8 md:pb-8 xl:px-20">
      <SearchHeader input={input} onChange={handleChange} onSubmit={handleSubmit} onClear={clear} kind={kind} onSelectKind={selectKind} />

      {kind === 'users' ? (
        <UserSearchResults state={users.state} onRetry={users.retry} suggestions={recommendations.people} />
      ) : (
        <div aria-live="polite" aria-busy={state.status === 'loading'} className="w-full">
          {/* Sin consulta: recomendaciones con la forma de una búsqueda (2026-12-04, no está en Figma). */}
          {state.status === 'idle' && recommendations.music.status === 'loading' && (
            <p className="text-sm leading-[1.4] text-fg-muted">Cargando recomendaciones…</p>
          )}
          {state.status === 'idle' && hasMusic && music && <SearchResultsView results={music} recommended />}
          {state.status === 'idle' && !hasMusic && recommendations.music.status !== 'loading' && (
            <p className="text-sm leading-[1.4] text-fg-muted">Busca canciones, álbumes o artistas.</p>
          )}

          {state.status === 'loading' && (
            <p className="text-sm leading-[1.4] text-fg-muted">Buscando “{state.query}”…</p>
          )}

          {state.status === 'error' && (
            <div className="flex w-full flex-col items-start gap-3 md:max-w-[800px]">
              <FormAlert message={state.message} />
              <SecondaryButton label="Reintentar" onClick={retry} />
            </div>
          )}

          {state.status === 'ready' &&
            (state.results.songs.length + state.results.albums.length + state.results.artists.length === 0 ? (
              <p className="text-sm leading-[1.4] text-fg-muted">
                No encontramos resultados para “{state.results.query}”.
              </p>
            ) : (
              <SearchResultsView results={state.results} />
            ))}
        </div>
      )}
    </div>
  )
}

import { useLoad } from '../../catalog/controllers/useLoad'
import type { UserSuggestion } from '../../social/models/social.types'
import { socialService } from '../../social/services/socialService'
import type { SearchKind, SearchResults } from '../models/search.types'
import { searchService } from '../services/searchService'

/** Personas recomendadas en la pestaña Usuarios vacía. */
const SUGGESTED_PEOPLE = 6

const loadMusic = (_key: string, signal: AbortSignal): Promise<SearchResults> => searchService.getRecommendedResults(signal)
const loadPeople = (_key: string, signal: AbortSignal): Promise<UserSuggestion[]> => socialService.getSuggestions(SUGGESTED_PEOPLE, signal)

/**
 * Recomendaciones del Buscador vacío (decisión del propietario, 2026-12-04; no están en Figma).
 * Música: GET /home con la forma de una búsqueda. Usuarios: GET /users/suggestions. Solo se piden
 * cuando no hay consulta, y cada una solo en su pestaña.
 */
export function useSearchRecommendations(query: string, kind: SearchKind) {
  const empty = query === ''
  const [music] = useLoad(empty && kind === 'music' ? 'music' : null, loadMusic)
  const [people] = useLoad(empty && kind === 'users' ? 'people' : null, loadPeople)
  return { music, people }
}

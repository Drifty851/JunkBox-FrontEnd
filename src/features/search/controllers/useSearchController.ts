import { useCallback, useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import { useSearchParams } from 'react-router'
import { ApiError } from '../../../shared/api/httpClient'
import { useAuth } from '../../auth/controllers/authContext'
import { toUserMessage } from '../../auth/services/errorMessages'
import { kindFromParam, SEARCH_KIND_PARAM, USERS_KIND_VALUE, type SearchKind, type SearchResults } from '../models/search.types'
import { searchService } from '../services/searchService'

/**
 * Espera tras la última tecla antes de buscar. 250 ms (antes 400): con datos ya guardados el
 * backend responde en 10–90 ms, así que la espera era casi todo el tiempo de carga.
 */
const DEBOUNCE_MS = 250
/** Límite del backend para `q`. */
export const MAX_QUERY_LENGTH = 200

export type SearchState =
  | { status: 'idle' }
  | { status: 'loading'; query: string }
  | { status: 'ready'; results: SearchResults }
  | { status: 'error'; query: string; message: string }

/** Resultado de una búsqueda, con la clave `${intento}:${consulta}` que lo produjo. */
type Outcome = { key: string; results: SearchResults } | { key: string; message: string }

export interface SearchController {
  input: string
  /** Consulta confirmada en la URL (`?q=`); la usa también la pestaña Usuarios. */
  query: string
  /** Pestaña activa (`?tipo=usuarios`). En Usuarios no se busca música. */
  kind: SearchKind
  selectKind: (kind: SearchKind) => void
  state: SearchState
  handleChange: (event: ChangeEvent<HTMLInputElement>) => void
  /** Enter: busca sin esperar al debounce. */
  handleSubmit: (event: FormEvent<HTMLFormElement>) => void
  clear: () => void
  retry: () => void
}

/**
 * Controlador del Buscador. La consulta vive en la URL (`?q=`): escribir la actualiza tras
 * DEBOUNCE_MS (sin crear entradas de historial) y cada cambio de `q` lanza la búsqueda,
 * cancelando la anterior. Un 401 cierra la sesión, como en Inicio.
 */
export function useSearchController(): SearchController {
  const { logout } = useAuth()
  const [params, setParams] = useSearchParams()
  const query = (params.get('q') ?? '').trim()
  const kind = kindFromParam(params.get(SEARCH_KIND_PARAM))
  const [input, setInput] = useState(query)
  const [outcome, setOutcome] = useState<Outcome | null>(null)
  const [attempt, setAttempt] = useState(0)
  /** Última consulta que escribió este controlador en la URL. */
  const committed = useRef(query)

  const commit = useCallback(
    (value: string) => {
      const next = value.trim().slice(0, MAX_QUERY_LENGTH)
      committed.current = next
      setParams(
        (current) => {
          const updated = new URLSearchParams(current)
          if (next === '') updated.delete('q')
          else updated.set('q', next)
          return updated
        },
        { replace: true },
      )
    },
    [setParams],
  )

  /** Cambiar de pestaña conserva la consulta y crea una entrada de historial ("atrás" vuelve). */
  const selectKind = useCallback(
    (next: SearchKind) => {
      setParams((current) => {
        const updated = new URLSearchParams(current)
        if (next === 'users') updated.set(SEARCH_KIND_PARAM, USERS_KIND_VALUE)
        else updated.delete(SEARCH_KIND_PARAM)
        return updated
      })
    },
    [setParams],
  )

  // La URL cambió desde fuera (atrás/adelante, enlace del Navbar): el campo la sigue.
  useEffect(() => {
    if (query === committed.current) return
    committed.current = query
    setInput(query)
  }, [query])

  // Debounce: lo escrito pasa a la URL al dejar de teclear.
  useEffect(() => {
    if (input.trim() === query) return
    const timer = setTimeout(() => commit(input), DEBOUNCE_MS)
    return () => clearTimeout(timer)
  }, [input, query, commit])

  // Búsqueda: una por cada `q` (o reintento); la anterior se cancela. El resultado se guarda
  // con su clave y el estado se deriva en el render (sin setState síncrono en el efecto).
  const key = `${attempt}:${query}`
  useEffect(() => {
    // La pestaña Usuarios tiene su propia búsqueda (useUserSearch): aquí no se busca música.
    if (query === '' || kind === 'users') return
    const controller = new AbortController()
    searchService
      .search(query, controller.signal)
      // Cada resultado trae sus calificaciones (SEARCH-03): el álbum destacado ya no pide su detalle.
      .then((results) => setOutcome({ key, results }))
      .catch((error: unknown) => {
        if (controller.signal.aborted) return
        if (error instanceof ApiError && error.status === 401) {
          void logout()
          return
        }
        setOutcome({ key, message: toUserMessage(error) })
      })
    return () => controller.abort()
  }, [key, query, kind, logout])

  let state: SearchState
  if (query === '') state = { status: 'idle' }
  else if (outcome?.key !== key) state = { status: 'loading', query }
  else if ('results' in outcome) state = { status: 'ready', results: outcome.results }
  else state = { status: 'error', query, message: outcome.message }

  const handleChange = useCallback((event: ChangeEvent<HTMLInputElement>) => setInput(event.target.value), [])

  const handleSubmit = useCallback(
    (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault()
      commit(input)
    },
    [commit, input],
  )

  const clear = useCallback(() => {
    setInput('')
    commit('')
  }, [commit])

  const retry = useCallback(() => setAttempt((value) => value + 1), [])

  return { input, query, kind, selectKind, state, handleChange, handleSubmit, clear, retry }
}

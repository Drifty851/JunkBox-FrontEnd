import { useCallback, useMemo, useState } from 'react'
import { cursorErrorMessage, useCursorList, type CursorListState, type CursorPage } from '../../../shared/hooks/useCursorList'
import { useAuth } from '../../auth/controllers/authContext'
import { toUserMessage } from '../../auth/services/errorMessages'
import type { ReviewComment } from '../../social/models/social.types'
import { socialService } from '../../social/services/socialService'
import { mentionFor } from '../models/reviewDetail'

/** Respuestas de un comentario principal: se piden al abrirlas ("Ver N respuestas"). */
export interface RepliesState {
  open: boolean
  loaded: boolean
  items: ReviewComment[]
  nextCursor: string | null
  loading: boolean
  error: string | null
}

const CLOSED: RepliesState = { open: false, loaded: false, items: [], nextCursor: null, loading: false, error: null }

/** Cambios hechos en esta visita sobre lo que trajo el servidor. */
interface LocalChanges {
  key: string
  added: ReviewComment[]
  patched: Record<string, ReviewComment>
  removed: string[]
  replies: Record<string, RepliesState>
  delta: number
}

const emptyChanges = (key: string): LocalChanges => ({ key, added: [], patched: {}, removed: [], replies: {}, delta: 0 })

export interface ReviewCommentsController {
  /** Comentarios principales (del más antiguo al más nuevo, como los devuelve el backend). */
  roots: CursorListState<ReviewComment>
  /** Total para "Comentarios (N)": el de la reseña más lo publicado o borrado aquí. */
  total: number
  repliesOf: (rootId: string) => RepliesState
  loadMoreRoots: () => void
  retry: () => void
  toggleReplies: (root: ReviewComment) => void
  loadMoreReplies: (root: ReviewComment) => void
  /** Publica un comentario principal. Devuelve el mensaje de error o null. */
  addComment: (content: string) => Promise<string | null>
  /** Responde dentro del hilo de `root`; si `target` es una respuesta, el texto empieza con "@usuario ". */
  reply: (root: ReviewComment, target: ReviewComment, content: string) => Promise<string | null>
  edit: (comment: ReviewComment, content: string) => Promise<string | null>
  remove: (comment: ReviewComment) => Promise<string | null>
}

/**
 * Comentarios de la Reseña Completa (COM-01 resuelto en el backend: GET/POST /reviews/{id}/comments,
 * GET /comments/{id}/replies, PUT/DELETE /comments/{id}). Hilos de 2 niveles con "@usuario"
 * (decisión del propietario, 2026-12-01, como YouTube o Instagram): responder a una respuesta la
 * agrega al mismo hilo; el backend la cuelga del comentario principal.
 * Los principales se paginan con `useCursorList`; lo que se publica, edita o borra se aplica encima
 * sin volver a pedir la lista.
 */
export function useReviewComments(reviewId: string, initialCount: number): ReviewCommentsController {
  const { logout } = useAuth()
  const toMessage = useMemo(() => cursorErrorMessage(logout, toUserMessage), [logout])
  const loadPage = useCallback(
    async (cursor: string | null, signal: AbortSignal): Promise<CursorPage<ReviewComment>> => {
      const page = await socialService.getCommentsPage('review', reviewId, cursor, signal)
      return { items: page.comments, nextCursor: page.next_cursor }
    },
    [reviewId],
  )
  const list = useCursorList(`comments:${reviewId}`, { loadPage, getId: (c) => c.id, toMessage })

  const [stored, setChanges] = useState<LocalChanges>(() => emptyChanges(reviewId))
  const changes = stored.key === reviewId ? stored : emptyChanges(reviewId)
  const update = useCallback(
    (fn: (current: LocalChanges) => LocalChanges) =>
      setChanges((previous) => fn(previous.key === reviewId ? previous : emptyChanges(reviewId))),
    [reviewId],
  )
  const setReplies = useCallback(
    (rootId: string, fn: (current: RepliesState) => RepliesState) =>
      update((c) => ({ ...c, replies: { ...c.replies, [rootId]: fn(c.replies[rootId] ?? CLOSED) } })),
    [update],
  )

  const fail = (error: unknown) => toMessage(error) ?? 'Inicia sesión de nuevo para continuar.'

  const roots: CursorListState<ReviewComment> = useMemo(() => {
    if (list.state.status !== 'ready') return list.state
    const seen = new Set(list.state.items.map((c) => c.id))
    const items = [...list.state.items, ...changes.added.filter((c) => !seen.has(c.id))]
      .filter((c) => !changes.removed.includes(c.id))
      .map((c) => changes.patched[c.id] ?? c)
    return { ...list.state, items }
  }, [list.state, changes])

  const fetchReplies = (root: ReviewComment, cursor: string | null) => {
      setReplies(root.id, (r) => ({ ...r, open: true, loading: true, error: null }))
      socialService
        .getCommentsPage('replies', root.id, cursor)
        .then((page) =>
          setReplies(root.id, (r) => {
            const seen = new Set(r.items.map((c) => c.id))
            const fresh = page.comments.filter((c) => !seen.has(c.id))
            return { ...r, loaded: true, loading: false, items: cursor ? [...r.items, ...fresh] : [...page.comments, ...r.items.filter((c) => !page.comments.some((p) => p.id === c.id))], nextCursor: page.next_cursor }
          }),
        )
        .catch((error: unknown) => setReplies(root.id, (r) => ({ ...r, loading: false, error: fail(error) })))
  }

  const repliesOf = (rootId: string) => {
    const r = changes.replies[rootId] ?? CLOSED
    return { ...r, items: r.items.filter((c) => !changes.removed.includes(c.id)).map((c) => changes.patched[c.id] ?? c) }
  }

  const bumpRoot = (rootId: string, by: number) =>
    update((c) => {
      const base = c.patched[rootId] ?? (list.state.status === 'ready' ? list.state.items.find((x) => x.id === rootId) : undefined) ?? c.added.find((x) => x.id === rootId)
      if (!base) return c
      return { ...c, patched: { ...c.patched, [rootId]: { ...base, replies_count: Math.max(0, base.replies_count + by) } } }
    })

  return {
    roots,
    total: Math.max(0, initialCount + changes.delta),
    repliesOf,
    loadMoreRoots: list.loadMore,
    retry: list.retry,
    toggleReplies: (root) => {
      const r = changes.replies[root.id] ?? CLOSED
      if (r.open) setReplies(root.id, (x) => ({ ...x, open: false }))
      else if (r.loaded) setReplies(root.id, (x) => ({ ...x, open: true }))
      else fetchReplies(root, null)
    },
    loadMoreReplies: (root) => {
      const r = changes.replies[root.id]
      if (r?.nextCursor && !r.loading) fetchReplies(root, r.nextCursor)
    },
    addComment: async (content) => {
      try {
        const created = await socialService.createComment(reviewId, content, null)
        update((c) => ({ ...c, added: [...c.added, created], delta: c.delta + 1 }))
        return null
      } catch (error) {
        return fail(error)
      }
    },
    reply: async (root, target, content) => {
      const text = target.id === root.id || target.author === null ? content : `${mentionFor(target.author.username)}${content}`
      try {
        const created = await socialService.createComment(reviewId, text, target.id)
        const current = changes.replies[root.id] ?? CLOSED
        if (current.loaded) setReplies(root.id, (r) => ({ ...r, open: true, items: [...r.items, created] }))
        else fetchReplies(root, null)
        bumpRoot(root.id, 1)
        update((c) => ({ ...c, delta: c.delta + 1 }))
        return null
      } catch (error) {
        return fail(error)
      }
    },
    edit: async (comment, content) => {
      try {
        const saved = await socialService.updateComment(comment.id, content)
        update((c) => ({ ...c, patched: { ...c.patched, [comment.id]: { ...(c.patched[comment.id] ?? comment), ...saved } } }))
        return null
      } catch (error) {
        return fail(error)
      }
    },
    remove: async (comment) => {
      try {
        await socialService.deleteComment(comment.id)
        if (comment.parent_id === null) {
          // Con respuestas, el backend lo deja como "comentario eliminado"; sin ellas, lo borra.
          if (comment.replies_count > 0) {
            update((c) => ({ ...c, patched: { ...c.patched, [comment.id]: { ...comment, deleted: true, content: null } }, delta: c.delta - 1 }))
          } else {
            update((c) => ({ ...c, removed: [...c.removed, comment.id], delta: c.delta - 1 }))
          }
        } else {
          const rootId = comment.parent_id
          update((c) => ({ ...c, removed: [...c.removed, comment.id], delta: c.delta - 1 }))
          bumpRoot(rootId, -1)
          // Un principal ya eliminado que se queda sin respuestas desaparece (el backend lo purga).
          const root = roots.status === 'ready' ? roots.items.find((x) => x.id === rootId) : undefined
          if (root?.deleted && root.replies_count <= 1) update((c) => ({ ...c, removed: [...c.removed, rootId] }))
        }
        return null
      } catch (error) {
        return fail(error)
      }
    },
  }
}

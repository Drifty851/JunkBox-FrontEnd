import { useId, useState, type FormEvent, type ReactNode } from 'react'
import { Link } from 'react-router'
import sendIcon from '../../../assets/icons/send-18.svg'
import { Avatar } from '../../../shared/ui/Avatar'
import { ConfirmDialog } from '../../../shared/ui/ConfirmDialog'
import { FormAlert } from '../../../shared/ui/FormAlert'
import { MaskIcon } from '../../../shared/ui/MaskIcon'
import { SecondaryButton } from '../../../shared/ui/SecondaryButton'
import { cn } from '../../../shared/utils/cn'
import { defaultAvatarUrl } from '../../../shared/utils/defaultAvatar'
import { formatRelativeTime } from '../../../shared/utils/formatTime'
import type { UserProfile } from '../../auth/models/auth.types'
import { userProfilePath } from '../../profile/models/profile'
import type { ReviewComment } from '../../social/models/social.types'
import type { ReviewCommentsController } from '../controllers/useReviewComments'
import { COMMENT_MAX_LENGTH, splitMention } from '../models/reviewDetail'

const authorName = (comment: ReviewComment) => comment.author?.display_name?.trim() || comment.author?.username || 'Usuario eliminado'
const LINK_BUTTON =
  'cursor-pointer rounded hover:text-fg hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg disabled:cursor-progress'

/**
 * CommentInput (Figma 14296:5773): borde `line`, radio 8, padding 12, separación 8; avatar 24,
 * texto Body/13 y "send" 18. También sirve para responder y editar (no están en Figma: mismo
 * estilo, con "Respondiendo a @usuario" o "Editando" encima y "Cancelar").
 */
function Composer({
  user,
  placeholder,
  label,
  initial = '',
  context,
  onCancel,
  onSubmit,
  autoFocus = false,
}: {
  user: UserProfile | null
  placeholder: string
  label: string
  initial?: string
  context?: string
  onCancel?: () => void
  onSubmit: (content: string) => Promise<string | null>
  autoFocus?: boolean
}) {
  const inputId = useId()
  const [value, setValue] = useState(initial)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const length = [...value.trim()].length
  const tooLong = length > COMMENT_MAX_LENGTH
  const canSend = length > 0 && !tooLong && !sending

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (!canSend) return
    setSending(true)
    setError(null)
    const failure = await onSubmit(value.trim())
    setSending(false)
    if (failure) setError(failure)
    else setValue('')
  }

  return (
    <form onSubmit={submit} className="flex w-full flex-col gap-2">
      {context && (
        <p className="flex items-center justify-between gap-2 text-[11px] leading-[1.4] text-fg-placeholder">
          <span className="truncate">{context}</span>
          {onCancel && (
            <button type="button" onClick={onCancel} className={LINK_BUTTON}>
              Cancelar
            </button>
          )}
        </p>
      )}
      <div className={cn('flex w-full items-center gap-2 rounded-lg border p-3', tooLong ? 'border-accent' : 'border-line')}>
        <Avatar src={user?.avatar_url ?? null} fallbackSrc={user ? defaultAvatarUrl(user.username) : null} alt="" className="size-6 shrink-0" />
        <label htmlFor={inputId} className="sr-only">
          {label}
        </label>
        <input
          id={inputId}
          type="text"
          value={value}
          autoFocus={autoFocus}
          onChange={(event) => {
            setValue(event.target.value)
            setError(null)
          }}
          placeholder={placeholder}
          aria-invalid={tooLong || undefined}
          className="min-w-0 flex-1 bg-transparent text-[13px] leading-[1.4] text-fg placeholder:text-fg-placeholder focus:outline-none"
        />
        <button
          type="submit"
          disabled={!canSend}
          aria-label={label}
          className="flex shrink-0 cursor-pointer rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg disabled:cursor-not-allowed disabled:opacity-40"
        >
          <MaskIcon src={sendIcon} size={18} className="bg-fg" />
        </button>
      </div>
      {tooLong && (
        <p role="alert" className="text-[11px] leading-[1.4] text-accent">
          El comentario no puede superar {COMMENT_MAX_LENGTH.toLocaleString('es-ES', { useGrouping: 'always' })} caracteres.
        </p>
      )}
      {error && <FormAlert message={error} />}
    </form>
  )
}

/** Texto del comentario; una mención inicial "@usuario" enlaza a su perfil. */
function CommentText({ comment }: { comment: ReviewComment }) {
  if (comment.deleted || comment.content === null) {
    return <p className="text-[13px] text-fg-placeholder italic">Comentario eliminado</p>
  }
  const { mention, text } = splitMention(comment.content)
  return (
    <p className="text-[13px] break-words whitespace-pre-line text-fg">
      {mention && (
        <>
          <Link to={userProfilePath(mention)} className="rounded font-semibold hover:underline focus-visible:outline-2 focus-visible:outline-fg">
            @{mention}
          </Link>{' '}
        </>
      )}
      {text}
    </p>
  )
}

interface ItemProps {
  comment: ReviewComment
  user: UserProfile | null
  onReply: () => void
  onDelete: () => void
  onEdit: (content: string) => Promise<string | null>
  children?: ReactNode
}

/**
 * CommentCard (Figma 14296:8890): avatar 28, separación 8; nombre Caption/12 SemiBold y hora
 * Caption/11 en text/secondary-2; texto Body/13; acciones Caption/11 en text/secondary-2.
 * Sin "♡ N": el backend no tiene Me gusta en comentarios (LIKE-02).
 */
function CommentItem({ comment, user, onReply, onDelete, onEdit, children }: ItemProps) {
  const [editing, setEditing] = useState(false)
  const name = authorName(comment)
  const author = comment.author
  const mine = user !== null && author !== null && user.id === author.id && !comment.deleted
  const edited = !comment.deleted && new Date(comment.updated_at).getTime() - new Date(comment.created_at).getTime() > 1000

  return (
    <li className="flex w-full flex-col gap-4">
      <article aria-label={`Comentario de ${name}`} className="flex w-full items-start gap-2">
        {author ? (
          <Link to={userProfilePath(author.username)} tabIndex={-1} aria-hidden="true" className="shrink-0">
            <Avatar src={author.avatar_url} fallbackSrc={defaultAvatarUrl(author.username)} alt="" className="size-7" />
          </Link>
        ) : (
          // Autor que eliminó su cuenta (USER-05): sin enlace, con el avatar vacío.
          <Avatar src={null} fallbackSrc={null} alt="" className="size-7 shrink-0" />
        )}
        <div className="flex min-w-0 flex-1 flex-col gap-1 leading-[1.4]">
          <p className="flex min-w-0 items-baseline gap-2 whitespace-nowrap">
            {author ? (
              <Link
                to={userProfilePath(author.username)}
                className="truncate rounded text-xs font-semibold text-fg hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg"
              >
                {comment.deleted ? 'Comentario eliminado' : name}
              </Link>
            ) : (
              <span className="truncate text-xs font-semibold text-fg">Comentario eliminado</span>
            )}
            <span className="text-[11px] text-fg-placeholder">
              {formatRelativeTime(comment.created_at)}
              {edited && ' · editado'}
            </span>
          </p>
          {editing ? (
            <Composer
              user={user}
              label="Guardar comentario"
              placeholder="Edita tu comentario…"
              initial={comment.content ?? ''}
              context="Editando tu comentario"
              autoFocus
              onCancel={() => setEditing(false)}
              onSubmit={async (content) => {
                const failure = await onEdit(content)
                if (!failure) setEditing(false)
                return failure
              }}
            />
          ) : (
            <CommentText comment={comment} />
          )}
          {!comment.deleted && !editing && (
            <p className="flex flex-wrap items-center gap-x-1 text-[11px] text-fg-placeholder">
              <button type="button" onClick={onReply} className={LINK_BUTTON}>
                Responder
              </button>
              {mine && (
                <>
                  <span aria-hidden="true">·</span>
                  <button type="button" onClick={() => setEditing(true)} className={LINK_BUTTON}>
                    Editar
                  </button>
                  <span aria-hidden="true">·</span>
                  <button type="button" onClick={onDelete} className={LINK_BUTTON}>
                    Eliminar
                  </button>
                </>
              )}
            </p>
          )}
        </div>
      </article>
      {children}
    </li>
  )
}

/** Un comentario principal con su hilo de respuestas (un solo nivel de sangría). */
function Thread({
  root,
  user,
  controller,
  onAskDelete,
}: {
  root: ReviewComment
  user: UserProfile | null
  controller: ReviewCommentsController
  onAskDelete: (comment: ReviewComment) => void
}) {
  const [replyTo, setReplyTo] = useState<ReviewComment | null>(null)
  const replies = controller.repliesOf(root.id)
  const repliesId = useId()
  const count = root.replies_count

  return (
    <CommentItem
      comment={root}
      user={user}
      onReply={() => setReplyTo(root)}
      onDelete={() => onAskDelete(root)}
      onEdit={(content) => controller.edit(root, content)}
    >
      <div className="ml-9 flex flex-col gap-4">
        {count > 0 && (
          <button
            type="button"
            aria-expanded={replies.open}
            aria-controls={repliesId}
            onClick={() => controller.toggleReplies(root)}
            className={cn(LINK_BUTTON, 'self-start text-[11px] leading-[1.4] font-medium text-fg-placeholder')}
          >
            {replies.open ? 'Ocultar respuestas' : count === 1 ? 'Ver 1 respuesta' : `Ver ${count} respuestas`}
          </button>
        )}
        {replies.open && (
          <ul id={repliesId} aria-label={`Respuestas a ${authorName(root)}`} aria-busy={replies.loading} className="flex flex-col gap-4">
            {replies.items.map((reply) => (
              <CommentItem
                key={reply.id}
                comment={reply}
                user={user}
                onReply={() => setReplyTo(reply)}
                onDelete={() => onAskDelete(reply)}
                onEdit={(content) => controller.edit(reply, content)}
              />
            ))}
          </ul>
        )}
        {replies.loading && <p className="text-[11px] text-fg-placeholder">Cargando respuestas…</p>}
        {replies.error && <FormAlert message={replies.error} />}
        {replies.open && replies.nextCursor && !replies.loading && (
          <button type="button" onClick={() => controller.loadMoreReplies(root)} className={cn(LINK_BUTTON, 'self-start text-[11px] text-fg-placeholder')}>
            Ver más respuestas
          </button>
        )}
        {replyTo && (
          <Composer
            key={replyTo.id}
            user={user}
            label="Enviar respuesta"
            placeholder="Escribe tu respuesta…"
            context={replyTo.author ? `Respondiendo a @${replyTo.author.username}` : 'Respondiendo'}
            autoFocus
            onCancel={() => setReplyTo(null)}
            onSubmit={async (content) => {
              const failure = await controller.reply(root, replyTo, content)
              if (!failure) setReplyTo(null)
              return failure
            }}
          />
        )}
      </div>
    </CommentItem>
  )
}

/**
 * CommentThread (Figma · ExpandedComments) con datos reales (2026-12-01): "Comentarios (N)" en
 * Title/18, los comentarios separados 24 y la caja para comentar. En escritorio va en un panel con
 * borde de 400 px (padding 24); en móvil, debajo de la reseña, sin borde. Se quitó "Más
 * recientes⌄": el backend los devuelve del más antiguo al más nuevo, como una conversación.
 * Hilos de 2 niveles: responder a una respuesta la agrega al mismo hilo con "@usuario" (mentionFor).
 */
export function CommentThread({ controller, user }: { controller: ReviewCommentsController; user: UserProfile | null }) {
  const [toDelete, setToDelete] = useState<ReviewComment | null>(null)
  const [deleteError, setDeleteError] = useState<string | null>(null)
  const { roots, total } = controller

  return (
    <section
      aria-labelledby="review-comments-title"
      aria-busy={roots.status === 'loading'}
      className="flex w-full flex-col gap-6 xl:w-[400px] xl:shrink-0 xl:rounded-lg xl:border xl:border-line xl:p-6"
    >
      <h2 id="review-comments-title" className="text-lg leading-[1.4] font-semibold text-fg">
        {`Comentarios (${total})`}
      </h2>

      {roots.status === 'loading' && (
        <ul aria-hidden="true" className="flex flex-col gap-6">
          {[0, 1].map((i) => (
            <li key={i} className="flex items-start gap-2">
              <span className="size-7 shrink-0 rounded-full bg-surface-input-disabled motion-safe:animate-pulse" />
              <span className="h-10 flex-1 rounded bg-surface-input-disabled motion-safe:animate-pulse" />
            </li>
          ))}
        </ul>
      )}

      {roots.status === 'error' && (
        <div className="flex flex-col items-start gap-3">
          <FormAlert message={roots.message} />
          <SecondaryButton label="Reintentar" onClick={controller.retry} />
        </div>
      )}

      {roots.status === 'ready' &&
        (roots.items.length === 0 ? (
          <p className="text-sm leading-[1.4] text-fg-muted">Todavía no hay comentarios. Sé el primero en comentar.</p>
        ) : (
          <ul aria-label="Comentarios" className="flex w-full flex-col gap-6">
            {roots.items.map((root) => (
              <Thread key={root.id} root={root} user={user} controller={controller} onAskDelete={setToDelete} />
            ))}
          </ul>
        ))}

      {roots.status === 'ready' && roots.hasMore && (
        <SecondaryButton
          label={roots.loadingMore ? 'Cargando…' : 'Ver más comentarios'}
          onClick={controller.loadMoreRoots}
          aria-disabled={roots.loadingMore || undefined}
        />
      )}
      {roots.status === 'ready' && roots.moreError && <FormAlert message={roots.moreError} />}
      {deleteError && <FormAlert message={deleteError} />}

      <Composer user={user} label="Enviar comentario" placeholder="Agrega un comentario…" onSubmit={controller.addComment} />

      <ConfirmDialog
        open={toDelete !== null}
        title="¿Eliminar tu comentario?"
        description="Tu comentario dejará de verse en esta reseña. Esta acción no se puede deshacer."
        confirmLabel="Eliminar"
        onCancel={() => setToDelete(null)}
        onConfirm={() => {
          const comment = toDelete
          setToDelete(null)
          setDeleteError(null)
          if (comment) void controller.remove(comment).then(setDeleteError)
        }}
      />
    </section>
  )
}


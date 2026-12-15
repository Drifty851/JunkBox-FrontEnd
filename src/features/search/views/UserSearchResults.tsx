import { Link } from 'react-router'
import { Avatar } from '../../../shared/ui/Avatar'
import { FormAlert } from '../../../shared/ui/FormAlert'
import { SecondaryButton } from '../../../shared/ui/SecondaryButton'
import { cn } from '../../../shared/utils/cn'
import { defaultAvatarUrl } from '../../../shared/utils/defaultAvatar'
import { formatCount } from '../../../shared/utils/formatRating'
import { useAuth } from '../../auth/controllers/authContext'
import { userProfilePath } from '../../profile/models/profile'
import { useFollow } from '../../social/controllers/socialContext'
import type { LoadState } from '../../catalog/controllers/useLoad'
import type { UserSuggestion } from '../../social/models/social.types'
import type { UserSearchState } from '../controllers/useUserSearch'
import type { UserResult } from '../models/search.types'

const followersLabel = (count: number) => (count === 1 ? '1 seguidor' : `${formatCount(count)} seguidores`)

/**
 * UserCard del Buscador (Figma 14296:9131): borde `line`, radio 8, separación 12; padding 12 y
 * avatar 40 en móvil (botón de 32), padding 24 y avatar 56 en escritorio (botón de 44); nombre
 * Title/16 SemiBold, @usuario Caption/12 y Button "Seguir" (Variant=Follow, color de acción) o
 * "Siguiendo" (Variant=Following, blanco con borde); "N seguidores" en Caption/12.
 * Sin bio (decisión del propietario, 2026-11-15). Toda la tarjeta abre el perfil; el botón queda
 * por encima del enlace. Seguir usa el estado compartido (2026-11-28) y el número de seguidores se
 * ajusta al momento; mientras no llega (TEMPORAL hasta SEARCH-05) la línea no se muestra.
 */
export function UserResultCard({ user, isMe, note }: { user: UserResult; isMe: boolean; note?: string }) {
  const name = user.displayName || user.username
  const follow = useFollow(user.id, user.following)
  const followers = user.followersCount === null ? null : Math.max(0, user.followersCount + Number(follow.following) - Number(user.following))

  return (
    <li className="relative flex w-full flex-col gap-3 rounded-lg border border-line p-3 md:p-6">
      <div className="flex w-full items-center gap-3">
        <Avatar src={user.avatarUrl} fallbackSrc={defaultAvatarUrl(user.username)} alt="" className="size-10 shrink-0 md:size-14" />
        <div className="flex min-w-0 flex-1 flex-col leading-[1.4] whitespace-nowrap">
          <Link
            to={userProfilePath(user.username)}
            className="truncate text-base font-semibold text-fg after:absolute after:inset-0 after:rounded-lg hover:underline focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-fg"
          >
            {name}
          </Link>
          <p className="truncate text-xs text-fg-placeholder">@{user.username}</p>
        </div>
        {!isMe && (
          <button
            type="button"
            onClick={follow.toggle}
            aria-pressed={follow.following}
            aria-disabled={follow.pending || undefined}
            aria-label={`${follow.following ? 'Dejar de seguir' : 'Seguir'} a ${name}`}
            className={cn(
              'relative z-[1] flex h-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border px-3 text-sm leading-[1.4] font-medium whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg md:h-11 md:px-4',
              follow.following ? 'border-line bg-surface-quickplay text-fg hover:bg-surface-input-disabled' : 'border-action bg-action text-on-action',
              follow.pending && 'cursor-progress',
            )}
          >
            {follow.following ? 'Siguiendo' : 'Seguir'}
          </button>
        )}
      </div>
      {note ? (
        <p className="text-xs leading-[1.4] text-fg-placeholder">{note}</p>
      ) : (
        followers !== null && <p className="text-xs leading-[1.4] text-fg-placeholder">{followersLabel(followers)}</p>
      )}
    </li>
  )
}

function CardSkeletons() {
  return [0, 1, 2].map((index) => (
    <li key={index} aria-hidden="true" className="flex w-full items-center gap-3 rounded-lg border border-line p-3 md:p-6">
      <span className="size-10 shrink-0 rounded-full bg-surface-input-disabled motion-safe:animate-pulse md:size-14" />
      <span className="h-4 w-48 rounded bg-surface-input-disabled motion-safe:animate-pulse" />
    </li>
  ))
}

/**
 * Buscador · Usuarios (Figma 14244:50943 / 14244:51045) con GET /users/search (SEARCH-04,
 * 2026-11-28). El panel "La música se descubre mejor en compañía" (CommunityContext) va sin el
 * bloque "Os une …" ni su botón, que necesitan saber qué música tienen en común (decisión del
 * propietario, 2026-11-15); en móvil no se muestra (Figma). Los estados inicial, cargando, vacío y
 * error no están en Figma (textos propios, como en Música).
 */
export function UserSearchResults({
  state,
  onRetry,
  suggestions,
}: {
  state: UserSearchState
  onRetry: () => void
  /** Sin consulta: personas recomendadas (GET /users/suggestions, 2026-12-04; no está en Figma). */
  suggestions: LoadState<UserSuggestion[]>
}) {
  const { user } = useAuth()
  const people = state.status === 'idle' && suggestions.status === 'ready' ? suggestions.data : []
  return (
    <div className="flex w-full flex-col gap-6 xl:flex-row xl:items-start xl:gap-12">
      <section
        aria-labelledby="user-results-title"
        aria-busy={state.status === 'loading'}
        className="flex w-full min-w-0 flex-col gap-3 xl:flex-1"
      >
        <div className="flex w-full items-center justify-between leading-[1.4] whitespace-nowrap">
          <h2 id="user-results-title" className="text-lg font-semibold text-fg">
            {people.length > 0 ? 'Personas recomendadas' : 'Personas con tu misma sintonía'}
          </h2>
          {state.status === 'ready' && state.users.length > 0 && (
            <p className="text-xs text-fg-placeholder">{state.users.length === 1 ? '1 resultado' : `${state.users.length} resultados`}</p>
          )}
        </div>

        {state.status === 'idle' && suggestions.status === 'loading' && (
          <ul className="flex w-full flex-col gap-3">
            <CardSkeletons />
          </ul>
        )}
        {people.length > 0 && (
          <ul className="flex w-full flex-col gap-3">
            {people.map((person) => (
              <UserResultCard
                key={person.id}
                isMe={person.id === user?.id}
                note={person.reason.text}
                user={{ id: person.id, username: person.username, displayName: person.display_name, avatarUrl: person.avatar_url, followersCount: null, following: false }}
              />
            ))}
          </ul>
        )}
        {state.status === 'idle' && people.length === 0 && suggestions.status !== 'loading' && (
          <p className="text-sm leading-[1.4] text-fg-muted">Busca personas por su nombre o @usuario.</p>
        )}

        {state.status === 'loading' && (
          <>
            <p className="sr-only">Buscando “{state.query}”…</p>
            <ul className="flex w-full flex-col gap-3">
              <CardSkeletons />
            </ul>
          </>
        )}

        {state.status === 'error' && (
          <div className="flex w-full flex-col items-start gap-3">
            <FormAlert message={state.message} />
            <SecondaryButton label="Reintentar" onClick={onRetry} />
          </div>
        )}

        {state.status === 'ready' &&
          (state.users.length === 0 ? (
            <p className="text-sm leading-[1.4] text-fg-muted">No encontramos personas con “{state.query}”.</p>
          ) : (
            <ul className="flex w-full flex-col gap-3">
              {state.users.map((person) => (
                <UserResultCard key={person.id} user={person} isMe={person.id === user?.id} />
              ))}
            </ul>
          ))}
      </section>
      <aside
        aria-labelledby="community-context-title"
        className="hidden w-full flex-col items-start gap-5 rounded-lg bg-surface-input-disabled p-6 md:flex xl:w-[384px] xl:shrink-0"
      >
        <h2 id="community-context-title" className="text-2xl leading-[1.4] font-bold text-fg">
          La música se descubre mejor en compañía.
        </h2>
        <p className="text-sm leading-[1.4] text-fg-soft">
          Sigue a quienes conozcas o que te interesen. Sus reseñas aparecerán en la pestaña Siguiendo de tu inicio.
        </p>
      </aside>
    </div>
  )
}

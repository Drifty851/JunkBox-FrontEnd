import { useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { Link } from 'react-router'
import watchHistoryIcon from '../../../assets/icons/watch-history-18.svg'
import { MaskIcon } from '../../../shared/ui/MaskIcon'
import { StarRating } from '../../../shared/ui/StarRating'
import { cn } from '../../../shared/utils/cn'
import { formatCount, formatRating } from '../../../shared/utils/formatRating'
import type { ReviewTargetType } from '../../reviews/models/review.types'
import { useUserRatings } from '../controllers/useUserRatings'
import { useUserReviews } from '../controllers/useUserReviews'
import { panelId, tabId, type RatingSummaryStats } from '../models/profile'
import { ProfileCursorList, ProfileReviewList } from './ProfileReviewList'
import { RatingRecord } from './RatingRecord'

/** Pestaña: con `to` es un enlace (pestañas por ruta, como Seguidores / Seguidos). */
export interface TabItem<T extends string> {
  id: T
  label: string
  /** Texto en móvil (< md) cuando `label` no cabe; en escritorio se usa `label`. */
  shortLabel?: string
  to?: string
}

/**
 * Tabs (Figma 14296:15934): alto 44, separación 24, borde inferior `line`. Pestaña activa
 * Body/14/SemiBold en text/primary-3 con borde inferior de 2 px en border/default-9 (color de acción:
 * negro en claro, naranja en oscuro); inactiva Body/14 en text/secondary-2.
 * Patrón ARIA tabs: flechas izquierda/derecha cambian de pestaña.
 */
export function ProfileTabList<T extends string>({
  tabs,
  active,
  onSelect,
  label,
  scrollable = false,
}: {
  tabs: TabItem<T>[]
  active: T
  onSelect: (tab: T) => void
  label: string
  /** Desplazamiento horizontal cuando las pestañas no caben (mi perfil en móvil, con "Guardadas"). */
  scrollable?: boolean
}) {
  const refs = useRef<Partial<Record<T, HTMLElement | null>>>({})

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return
    event.preventDefault()
    const index = tabs.findIndex((tab) => tab.id === active)
    const next = tabs[(index + (event.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length].id
    onSelect(next)
    refs.current[next]?.focus()
  }

  return (
    <div
      role="tablist"
      aria-label={label}
      onKeyDown={onKeyDown}
      className={cn('flex w-full items-start gap-6 border-b border-line', scrollable && 'overflow-x-auto no-scrollbar')}
    >
      {tabs.map((tab) => {
        const selected = tab.id === active
        const props = {
          ref: (element: HTMLElement | null) => {
            refs.current[tab.id] = element
          },
          id: tabId(tab.id),
          role: 'tab',
          'aria-selected': selected,
          'aria-controls': panelId(tab.id),
          tabIndex: selected ? 0 : -1,
          className: cn(
            '-mb-px cursor-pointer py-3 text-sm leading-[1.4] whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg',
            selected ? 'border-b-2 border-action font-semibold text-link' : 'border-b-2 border-transparent text-fg-placeholder',
          ),
        }
        const text = tab.shortLabel ? (
          <>
            <span className="md:hidden">{tab.shortLabel}</span>
            <span className="hidden md:inline">{tab.label}</span>
          </>
        ) : (
          tab.label
        )
        return tab.to ? (
          <Link key={tab.id} {...props} to={tab.to} replace>
            {text}
          </Link>
        ) : (
          <button key={tab.id} {...props} type="button" onClick={() => onSelect(tab.id)}>
            {text}
          </button>
        )
      })}
    </div>
  )
}

/** Filtro de las listas del perfil: todo o un tipo de objetivo (`target_type` del backend). */
type TargetFilter = ReviewTargetType | 'all'

const FILTER_OPTIONS: { value: TargetFilter; label: string }[] = [
  { value: 'all', label: 'Todo' },
  { value: 'song', label: 'Canciones' },
  { value: 'album', label: 'Álbumes' },
  { value: 'artist', label: 'Artistas' },
]

/** Nombre del tipo en plural para el aviso de lista vacía con filtro. */
const FILTER_NOUN: Record<ReviewTargetType, string> = { song: 'canciones', album: 'álbumes', artist: 'artistas' }

const toTargetType = (filter: TargetFilter): ReviewTargetType | null => (filter === 'all' ? null : filter)

/**
 * SectionHeader de la pestaña: Title/18/SemiBold y, en lugar del "Más recientes⌄" de Figma (Caption/12,
 * que no hacía nada), un menú con el mismo estilo que filtra por tipo (decisión del propietario,
 * 2026-12-15). El backend no permite ordenar: la lista va siempre de lo más reciente a lo más antiguo.
 */
function ListHeader({ id, title, filter, onFilter }: { id: string; title: string; filter: TargetFilter; onFilter: (filter: TargetFilter) => void }) {
  return (
    <div className="flex w-full items-center justify-between gap-3 leading-[1.4] whitespace-nowrap">
      <h2 id={id} className="text-lg font-semibold text-fg">
        {title}
      </h2>
      <label className="relative flex items-center">
        <span className="sr-only">Mostrar</span>
        <select
          value={filter}
          onChange={(event) => onFilter(event.target.value as TargetFilter)}
          className="h-11 cursor-pointer appearance-none rounded bg-transparent pr-5 pl-2 text-right text-xs text-fg-soft hover:text-fg focus-visible:outline-2 focus-visible:outline-fg md:h-8"
        >
          {FILTER_OPTIONS.map((option) => (
            <option key={option.value} value={option.value} className="bg-surface text-fg">
              {option.label}
            </option>
          ))}
        </select>
        <span aria-hidden="true" className="pointer-events-none absolute right-1 -translate-y-0.5 text-xs text-fg-soft">
          ⌄
        </span>
      </label>
    </div>
  )
}

/** Panel lateral de escritorio (Figma · ProfileListening / RatingSummary): surface/default-3, padding 24, separación 20. */
function SidePanel({ children, label }: { children: ReactNode; label: string }) {
  return (
    <aside aria-label={label} className="hidden w-full flex-col items-start gap-5 rounded-lg bg-surface-input-disabled p-6 md:flex xl:w-[336px] xl:shrink-0">
      {children}
    </aside>
  )
}

/** Reseñas publicadas de un usuario (PROF-01), de la más reciente a la más antigua. */
function PublishedReviews({ userId, own, targetType }: { userId: string; own: boolean; targetType: ReviewTargetType | null }) {
  const list = useUserReviews(userId, targetType)
  const empty = targetType
    ? `No hay reseñas de ${FILTER_NOUN[targetType]}.`
    : own
      ? 'Todavía no publicas reseñas. Califica una canción, un álbum o un artista y cuéntanos qué te pareció.'
      : 'Todavía no publica reseñas.'
  return <ProfileReviewList list={list} loadingLabel={own ? 'Cargando tus reseñas…' : 'Cargando sus reseñas…'} emptyMessage={empty} />
}

/**
 * "Mis Reseñas" (Figma · Perfil Público, PublishedReviews). Las reseñas vienen de
 * GET /users/{id}/reviews (PROF-01). El panel "Suena mucho por aquí" (ProfileListening) se quitó
 * hasta que el backend tenga las canciones más escuchadas (PROF-04; decisión del propietario,
 * 2026-12-15). `userId` es null mientras carga el perfil.
 */
export function ReviewsTab({ userId, own = true }: { userId: string | null; own?: boolean }) {
  const [filter, setFilter] = useState<TargetFilter>('all')
  const targetType = toTargetType(filter)
  return (
    <>
      <section aria-labelledby="profile-reviews-title" className="flex w-full min-w-0 flex-col gap-3 md:flex-1 md:gap-4">
        <ListHeader id="profile-reviews-title" title="Reseñas publicadas" filter={filter} onFilter={setFilter} />
        <div className="flex w-full min-w-0 flex-col gap-6">
          {userId ? (
            <PublishedReviews key={`${userId}:${filter}`} userId={userId} own={own} targetType={targetType} />
          ) : (
            <div aria-hidden="true" className="h-56 w-full rounded-lg bg-surface-input-disabled motion-safe:animate-pulse" />
          )}
        </div>
      </section>
    </>
  )
}

/** Historial de calificaciones de un usuario (PROF-02), del último cambio de puntaje al más antiguo. */
function RatingHistory({ userId, own, targetType }: { userId: string; own: boolean; targetType: ReviewTargetType | null }) {
  const list = useUserRatings(userId, targetType)
  const empty = targetType
    ? `No hay calificaciones de ${FILTER_NOUN[targetType]}.`
    : own
      ? 'Todavía no calificas nada. Busca una canción, un álbum o un artista y dale estrellas.'
      : 'Todavía no califica nada.'
  return (
    <ProfileCursorList
      list={list}
      loadingLabel={own ? 'Cargando tus calificaciones…' : 'Cargando sus calificaciones…'}
      emptyMessage={empty}
      renderItems={(ratings) => (
        <ul aria-label="Calificaciones" className="flex w-full flex-col">
          {ratings.map((rating) => (
            <RatingRecord key={rating.id} rating={rating} own={own} />
          ))}
        </ul>
      )}
    />
  )
}

/**
 * "Historial de Calificaciones" (Figma · RatingRecord + RatingSummary "Una vida en canciones"). La
 * lista viene de GET /users/{id}/ratings (PROF-02) y el resumen de GET /users/{id} (PROF-03). El
 * encabezado es "N calificaciones", como en Figma. `userId` es null mientras carga el perfil.
 */
export function RatingsTab({
  userId,
  name,
  summary,
  count,
  own = true,
}: {
  userId: string | null
  name: string
  summary: RatingSummaryStats
  /** Total de calificaciones (PROF-03), o null mientras carga. */
  count: number | null
  own?: boolean
}) {
  const [filter, setFilter] = useState<TargetFilter>('all')
  const title = count === null ? 'Calificaciones' : count === 1 ? '1 calificación' : `${formatCount(count)} calificaciones`
  return (
    <>
      <section aria-labelledby="profile-ratings-title" className="flex w-full min-w-0 flex-col gap-1 md:flex-1">
        <ListHeader id="profile-ratings-title" title={title} filter={filter} onFilter={setFilter} />
        <div className="flex w-full min-w-0 flex-col gap-6">
          {userId ? (
            <RatingHistory key={`${userId}:${filter}`} userId={userId} own={own} targetType={toTargetType(filter)} />
          ) : (
            <div aria-hidden="true" className="h-56 w-full rounded-lg bg-surface-input-disabled motion-safe:animate-pulse" />
          )}
        </div>
      </section>
      <SidePanel label="Una vida en canciones">
        <span className="flex size-6 items-center justify-center">
          <MaskIcon src={watchHistoryIcon} size={18} className="bg-fg" />
        </span>
        <h2 className="text-2xl leading-[1.4] font-bold text-fg">Una vida en canciones.</h2>
        <p className="text-sm leading-[1.4] text-fg-soft">Cada estrella guarda una escucha. Este es el mapa musical de {name}.</p>
        <dl className="flex w-full items-start justify-between leading-[1.4] whitespace-nowrap">
          <div className="flex flex-col-reverse gap-1">
            <dt className="text-xs text-fg-placeholder">Media personal</dt>
            <dd className="text-[32px] font-bold text-fg">
              {summary.average === null ? <SinDatos /> : formatRating(summary.average)}
            </dd>
          </div>
          <div className="flex flex-col-reverse gap-1">
            <dt className="text-xs text-fg-placeholder">Cinco estrellas</dt>
            <dd className="text-[32px] font-bold text-fg">{summary.fiveStars === null ? <SinDatos /> : summary.fiveStars}</dd>
          </div>
        </dl>
        <StarRating value={summary.average ?? 0} size="lg" />
      </SidePanel>
    </>
  )
}

/** "—" con su lectura para lectores de pantalla. */
export function SinDatos() {
  return (
    <>
      <span aria-hidden="true">—</span>
      <span className="sr-only">sin datos</span>
    </>
  )
}

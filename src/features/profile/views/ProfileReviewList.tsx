import type { ReactNode } from 'react'
import type { CursorListController } from '../../../shared/hooks/useCursorList'
import { useInfiniteScroll } from '../../../shared/hooks/useInfiniteScroll'
import { FormAlert } from '../../../shared/ui/FormAlert'
import { reviewedMusicFromSummary } from '../../reviews/services/reviewDetailService'
import type { Review } from '../../reviews/models/review.types'
import { SocialReviewCard } from '../../social/views/SocialReviewCard'

const RETRY_CLASSES =
  'cursor-pointer self-start text-link-sm font-medium text-link underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg'

function Skeleton() {
  return <div aria-hidden="true" className="h-56 w-full rounded-lg bg-surface-input-disabled motion-safe:animate-pulse" />
}

interface ProfileCursorListProps<T> {
  list: CursorListController<T>
  /** Texto para lectores de pantalla mientras carga la primera página. */
  loadingLabel: string
  emptyMessage: string
  /** Pinta los elementos cargados. */
  renderItems: (items: T[]) => ReactNode
}

/**
 * Lista paginada del perfil (reseñas, guardadas e historial de calificaciones): scroll infinito
 * con los estados de carga, error, vacío y "Reintentar".
 */
export function ProfileCursorList<T>({ list, loadingLabel, emptyMessage, renderItems }: ProfileCursorListProps<T>) {
  const { state, loadMore, retry } = list
  const canLoadMore = state.status === 'ready' && state.hasMore && !state.loadingMore && state.moreError === null
  const sentinelRef = useInfiniteScroll(loadMore, canLoadMore)

  if (state.status === 'loading') {
    return (
      <>
        <p className="sr-only">{loadingLabel}</p>
        <Skeleton />
      </>
    )
  }
  if (state.status === 'error') {
    return (
      <div className="flex flex-col items-start gap-2">
        <FormAlert message={state.message} />
        <button type="button" onClick={retry} className={RETRY_CLASSES}>
          Reintentar
        </button>
      </div>
    )
  }
  if (state.items.length === 0) return <p className="text-sm leading-[1.4] text-fg-muted">{emptyMessage}</p>

  return (
    <>
      {renderItems(state.items)}
      {state.loadingMore && (
        <>
          <p className="sr-only">Cargando más…</p>
          <Skeleton />
        </>
      )}
      {state.moreError !== null && (
        <div className="flex flex-col items-start gap-2">
          <FormAlert message={state.moreError} />
          <button type="button" onClick={loadMore} className={RETRY_CLASSES}>
            Reintentar
          </button>
        </div>
      )}
      {state.hasMore && <div ref={sentinelRef} aria-hidden="true" className="h-px w-full" />}
    </>
  )
}

/** Reseñas del perfil (Mis Reseñas y Guardadas) con la misma ReviewCard del feed de Inicio. */
export function ProfileReviewList({ list, loadingLabel, emptyMessage }: Omit<ProfileCursorListProps<Review>, 'renderItems'>) {
  return (
    <ProfileCursorList
      list={list}
      loadingLabel={loadingLabel}
      emptyMessage={emptyMessage}
      renderItems={(reviews) =>
        reviews.map((review) => <SocialReviewCard key={review.id} review={review} music={reviewedMusicFromSummary(review.target)} />)
      }
    />
  )
}

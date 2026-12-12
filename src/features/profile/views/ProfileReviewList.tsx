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

interface ProfileReviewListProps {
  list: CursorListController<Review>
  /** Texto para lectores de pantalla mientras carga la primera página. */
  loadingLabel: string
  emptyMessage: string
}

/**
 * Lista de reseñas del perfil (Mis Reseñas y Guardadas): la misma ReviewCard y el scroll infinito
 * del feed de Inicio, con sus estados de carga, error, vacío y "Reintentar".
 */
export function ProfileReviewList({ list, loadingLabel, emptyMessage }: ProfileReviewListProps) {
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
      {state.items.map((review) => (
        <SocialReviewCard key={review.id} review={review} music={reviewedMusicFromSummary(review.target)} />
      ))}
      {state.loadingMore && (
        <>
          <p className="sr-only">Cargando más reseñas…</p>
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

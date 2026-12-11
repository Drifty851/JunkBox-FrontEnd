import { useInfiniteScroll } from '../../../shared/hooks/useInfiniteScroll'
import { FormAlert } from '../../../shared/ui/FormAlert'
import { reviewedMusicFromSummary } from '../../reviews/services/reviewDetailService'
import { SocialReviewCard } from '../../social/views/SocialReviewCard'
import { useSavedReviews } from '../controllers/useSavedReviews'

const RETRY_CLASSES =
  'cursor-pointer self-start text-link-sm font-medium text-link underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg'

function Skeleton() {
  return <div aria-hidden="true" className="h-56 w-full rounded-lg bg-surface-input-disabled motion-safe:animate-pulse" />
}

/**
 * Pestaña "Guardadas" (solo en mi perfil; no está en Figma, decisión del propietario 2026-12-10):
 * mis reseñas guardadas con la misma ReviewCard y el scroll infinito del feed de Inicio. Nadie más
 * ve mis guardados y no hay contador público (REV-01).
 */
export function SavedTab({ userId }: { userId: string }) {
  const { state, loadMore, retry } = useSavedReviews(userId)
  const canLoadMore = state.status === 'ready' && state.hasMore && !state.loadingMore && state.moreError === null
  const sentinelRef = useInfiniteScroll(loadMore, canLoadMore)

  return (
    <section
      aria-label="Reseñas guardadas"
      aria-busy={state.status === 'loading' || (state.status === 'ready' && state.loadingMore)}
      className="flex w-full min-w-0 flex-col gap-6"
    >
      {state.status === 'loading' ? (
        <>
          <p className="sr-only">Cargando tus reseñas guardadas…</p>
          <Skeleton />
        </>
      ) : state.status === 'error' ? (
        <div className="flex flex-col items-start gap-2">
          <FormAlert message={state.message} />
          <button type="button" onClick={retry} className={RETRY_CLASSES}>
            Reintentar
          </button>
        </div>
      ) : state.items.length === 0 ? (
        <p className="text-sm leading-[1.4] text-fg-muted">
          Todavía no guardas reseñas. Toca el marcador de una reseña para encontrarla aquí después.
        </p>
      ) : (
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
      )}
    </section>
  )
}

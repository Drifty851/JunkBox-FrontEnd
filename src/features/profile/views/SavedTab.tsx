import { useSavedReviews } from '../controllers/useSavedReviews'
import { ProfileReviewList } from './ProfileReviewList'

/**
 * Pestaña "Guardadas" (solo en mi perfil; no está en Figma, decisión del propietario 2026-12-10):
 * mis reseñas guardadas con la misma ReviewCard y el scroll infinito del feed de Inicio. Nadie más
 * ve mis guardados y no hay contador público (REV-01).
 */
export function SavedTab({ userId }: { userId: string }) {
  const list = useSavedReviews(userId)
  const { state } = list

  return (
    <section
      aria-label="Reseñas guardadas"
      aria-busy={state.status === 'loading' || (state.status === 'ready' && state.loadingMore)}
      className="flex w-full min-w-0 flex-col gap-6"
    >
      <ProfileReviewList
        list={list}
        loadingLabel="Cargando tus reseñas guardadas…"
        emptyMessage="Todavía no guardas reseñas. Toca el marcador de una reseña para encontrarla aquí después."
      />
    </section>
  )
}

import { Link } from 'react-router'
import { StarRating } from '../../../shared/ui/StarRating'
import { formatRating } from '../../../shared/utils/formatRating'
import { formatRecordDate } from '../../../shared/utils/formatTime'
import type { ReviewTargetType } from '../../reviews/models/review.types'
import { writeReviewPathFor } from '../../reviews/models/writeReview'
import { reviewedMusicFromSummary } from '../../reviews/services/reviewDetailService'
import type { UserRating } from '../../social/models/social.types'

const TYPE_LABEL: Record<ReviewTargetType, string> = { song: 'Canción', album: 'Álbum', artist: 'Artista' }

/**
 * RatingRecord (Figma 14296:8719): portada de 48 con radio 4, título Body/14/SemiBold y "Artista ·
 * Tipo" Caption/12 en text/secondary-2; a la derecha StarRating de 86×14 y la fecha Caption/11.
 * Separación 12, padding vertical 12 y borde inferior `line`. La fila abre la ficha de lo calificado
 * (sin enlace si ya no existe). En mi perfil, cada fila lleva además "Cambiar calificación" (o "…o
 * reseña" si la tiene) hacia Escribir Reseña (decisión del propietario, 2026-12-12; no está en Figma).
 */
export function RatingRecord({ rating, own = false }: { rating: UserRating; own?: boolean }) {
  const music = reviewedMusicFromSummary(rating.target)
  const type = TYPE_LABEL[rating.target.type]
  const title = music?.title ?? 'No disponible'
  const subtitle = music?.artistName ? `${music.artistName} · ${type}` : type
  const date = formatRecordDate(rating.updated_at)
  const editHref = own ? writeReviewPathFor(rating.target) : null

  const content = (
    <>
      <span className="block size-12 shrink-0 overflow-hidden rounded bg-surface-input-disabled">
        {music?.imageUrl && <img src={music.imageUrl} alt="" loading="lazy" className="size-full object-cover" />}
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-1 leading-[1.4]">
        <span className="truncate text-sm font-semibold text-fg">{title}</span>
        <span className="truncate text-xs text-fg-placeholder">{subtitle}</span>
      </span>
      <span className="flex shrink-0 flex-col items-end gap-1">
        <StarRating value={rating.score} size="record" />
        <span className="text-[11px] leading-[1.4] whitespace-nowrap text-fg-placeholder">{date}</span>
      </span>
    </>
  )

  const classes = 'flex w-full items-center gap-3 py-3'
  return (
    <li className="border-b border-line">
      {music ? (
        <Link
          to={music.href}
          aria-label={`${title}, ${subtitle}: ${formatRating(rating.score)} de 5 estrellas, ${date}`}
          className={`${classes} rounded-sm hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg`}
        >
          {content}
        </Link>
      ) : (
        <div className={classes}>{content}</div>
      )}
      {editHref && (
        <Link
          to={editHref}
          aria-label={`Cambiar tu calificación${rating.review_id ? ' o reseña' : ''} de ${title}`}
          className="-mt-1 mb-3 ml-15 inline-block rounded text-xs leading-[1.4] text-link underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg"
        >
          {rating.review_id ? 'Cambiar calificación o reseña' : 'Cambiar calificación'}
        </Link>
      )}
    </li>
  )
}

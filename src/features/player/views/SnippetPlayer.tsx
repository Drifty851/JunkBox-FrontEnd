import pauseIcon from '../../../assets/icons/pause-24.svg'
import playIcon from '../../../assets/icons/play-14.svg'
import { MaskIcon } from '../../../shared/ui/MaskIcon'
import { cn } from '../../../shared/utils/cn'
import { useOptionalPlayer } from '../controllers/playerContext'
import { formatPlaybackTime } from '../models/player'
import { waveBars } from '../models/waveform'
import { SnippetOpenSpotify } from './SnippetOpenSpotify'

/** Barras de Figma (SnippetPlayer-06). */
const BAR_COUNT = 40

/** Aviso cuando suena la vista previa en lugar del tramo exacto (decisión del propietario, 2026-12-12). */
export const SNIPPET_PREVIEW_NOTICE = 'Suena la vista previa de 30 s, no el fragmento exacto: el fragmento exacto suena con Spotify Premium.'

interface SnippetPlayerProps {
  /** Identifica este fragmento en el reproductor (por ejemplo, el id de la reseña). */
  playKey: string
  spotifyId: string
  startMs: number
  durationMs: number
  /** Para el nombre accesible ("Reproducir el fragmento de Flowers"). */
  title: string
  className?: string
}

/**
 * SnippetPlayer (Figma · 14296:7133, "Fragmento · 30 s"): el fragmento que eligió el autor de la
 * reseña (REV-03). Suena de fondo, sin MiniPlayer; las barras se iluminan (negro en claro, blanco en
 * oscuro) conforme avanza. Las barras son decorativas por canción (`waveform.ts`).
 */
export function SnippetPlayer({ playKey, spotifyId, startMs, durationMs, title, className }: SnippetPlayerProps) {
  const player = useOptionalPlayer()
  const snippet = player?.state.snippet?.key === playKey ? player.state.snippet : null
  const playing = snippet?.status === 'loading' || snippet?.status === 'playing'
  const bars = waveBars(spotifyId, startMs, startMs + durationMs, BAR_COUNT)
  // Parte ya sonada: con la vista previa, la proporción de lo que dura (puede ser menos que el tramo).
  const lit = playing && snippet.durationMs > 0 ? Math.round((snippet.progressMs / snippet.durationMs) * BAR_COUNT) : 0

  return (
    <div className={cn('flex w-full flex-col gap-1', className)}>
      <div className="flex w-full items-center gap-3 rounded-lg bg-surface-input-disabled p-3">
        <button
          type="button"
          onClick={() => player?.playSnippet({ key: playKey, spotifyId, startMs, durationMs })}
          disabled={!player}
          aria-label={playing ? `Detener el fragmento de ${title}` : `Reproducir el fragmento de ${title}`}
          aria-busy={snippet?.status === 'loading' || undefined}
          className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full bg-action focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg disabled:cursor-default md:size-8"
        >
          {/* 44 px en el celular para tocarlo con facilidad (2026-12-15); 32 en escritorio (Figma). */}
          <MaskIcon src={playing ? pauseIcon : playIcon} size={16} className="bg-on-action" />
        </button>
        <div className="flex min-w-0 flex-1 flex-col">
          <div aria-hidden="true" className="flex h-10 w-full items-center gap-1">
            {bars.map((height, index) => (
              <span
                key={index}
                className={cn('min-w-px flex-1 rounded-[2px] transition-colors', index < lit ? 'bg-fg' : 'bg-line')}
                style={{ height }}
              />
            ))}
          </div>
          <div className="flex w-full justify-between text-[10px] leading-[1.4] whitespace-nowrap text-fg-soft tabular-nums">
            <span>{formatPlaybackTime(startMs)}</span>
            <span>Fragmento · {Math.round(durationMs / 1000)} s</span>
            <span>{formatPlaybackTime(startMs + durationMs)}</span>
          </div>
        </div>
      </div>
      {snippet?.preview && snippet.status !== 'error' && (
        <p role="status" className="text-[11px] leading-[1.4] text-accent">
          {SNIPPET_PREVIEW_NOTICE}
        </p>
      )}
      {snippet?.status === 'no-device' && (
        <SnippetOpenSpotify request={{ key: playKey, spotifyId, startMs, durationMs }} message={snippet.message ?? ''} />
      )}
      {snippet?.status === 'error' && (
        <p role="status" className="text-[11px] leading-[1.4] text-accent">
          {snippet.message}
        </p>
      )}
    </div>
  )
}

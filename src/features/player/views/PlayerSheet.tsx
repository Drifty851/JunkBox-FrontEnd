import { useEffect, useRef } from 'react'
import chevronUpIcon from '../../../assets/icons/chevron-up-20.svg'
import { Link } from 'react-router'
import { MaskIcon } from '../../../shared/ui/MaskIcon'
import { cn } from '../../../shared/utils/cn'
import { songPath } from '../../catalog/models/catalogPaths'
import { usePlayer } from '../controllers/playerContext'
import { useOpenSongPage } from '../controllers/useOpenSongPage'
import { formatPlaybackTime } from '../models/player'
import { FinishButton, ICON_BUTTON, PlayPauseButton, ProgressBar, RestartButton, VolumeControl } from './PlayerControls'

/**
 * Vista ampliada del reproductor (flecha chevron-up del MiniPlayer). No está en Figma: propuesta
 * aprobada por el propietario (2026-11-13) para tener en móvil atrás, adelante y volumen, que el
 * MiniPlayer de Figma no muestra. Usa los mismos iconos y tokens. Pantalla completa en móvil y panel
 * centrado en escritorio; Escape o la flecha la cierran.
 */
function Cover({ url }: { url: string | null }) {
  return (
    <span className="block aspect-square w-full max-w-72 overflow-hidden rounded bg-surface-input-disabled">
      {url && <img src={url} alt="" className="size-full object-cover" />}
    </span>
  )
}

function TrackText({ title, artist }: { title: string; artist: string }) {
  return (
    <span className="flex w-full flex-col gap-1 text-center leading-[1.4]">
      <span className="truncate text-xl font-semibold text-fg group-hover:underline">{title}</span>
      <span className="truncate text-sm text-fg-soft">{artist}</span>
    </span>
  )
}

export function PlayerSheet() {
  const { state, setExpanded } = usePlayer()
  const { open, opening } = useOpenSongPage()
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    closeRef.current?.focus()
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setExpanded(false)
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [setExpanded])

  const track = state.track
  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center bg-bg md:items-center md:bg-black/40" onClick={() => setExpanded(false)}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Reproductor"
        onClick={(event) => event.stopPropagation()}
        className="flex size-full flex-col items-center gap-6 bg-bg px-6 pt-4 pb-[max(24px,env(safe-area-inset-bottom))] md:h-auto md:max-w-md md:rounded-lg md:border md:border-line md:p-8"
      >
        <button
          ref={closeRef}
          type="button"
          onClick={() => setExpanded(false)}
          aria-label="Reducir reproductor"
          className={cn(ICON_BUTTON, 'size-11 self-start rotate-180')}
        >
          <MaskIcon src={chevronUpIcon} size={24} className="bg-fg" />
        </button>

        {/* Carátula y título abren la ficha de la canción y cierran la vista (2026-11-15). */}
        {track?.spotifyId ? (
          <Link
            to={songPath(track.spotifyId)}
            onClick={(event) => open(event, track, () => setExpanded(false))}
            aria-busy={opening || undefined}
            aria-label={`Abrir la ficha de ${track.title}`}
            className="group flex w-full flex-col items-center gap-6 rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg"
          >
            <Cover url={track.imageUrl} />
            <TrackText title={track.title} artist={track.artist} />
          </Link>
        ) : (
          <>
            <Cover url={null} />
            <TrackText title="Preparando el reproductor…" artist="Spotify" />
          </>
        )}

        <div className="flex w-full flex-col gap-2">
          <ProgressBar thickness={4} className="w-full" />
          <div className="flex justify-between text-xs leading-[1.4] text-fg-placeholder tabular-nums">
            <span>{formatPlaybackTime(state.positionMs)}</span>
            <span>{formatPlaybackTime(state.durationMs)}</span>
          </div>
        </div>

        {/* Botones grandes para tocarlos con facilidad (2026-12-15). */}
        <div className="flex items-center gap-8">
          <RestartButton iconSize={28} className="size-14" />
          <PlayPauseButton size={32} className="size-16 bg-surface-input-disabled" />
          <FinishButton iconSize={28} className="size-14" />
        </div>

        <VolumeControl className="w-full max-w-72" sliderClassName="min-w-0 flex-1" />

        {/* Spotify Connect (2026-11-19): la música sale de la app de Spotify de este dispositivo. */}
        {state.mode === 'connect' && state.deviceName && (
          <p className="text-xs leading-[1.4] text-fg-placeholder">Sonando en Spotify · {state.deviceName}</p>
        )}
        {/* Vista previa de 30 s (PLAY-01): el motivo, en naranja. */}
        {state.mode === 'preview' && state.previewMessage && (
          <p className="max-w-72 text-center text-xs leading-[1.4] text-accent">{state.previewMessage}</p>
        )}
      </div>
    </div>
  )
}

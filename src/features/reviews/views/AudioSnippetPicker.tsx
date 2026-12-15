import pauseIcon from '../../../assets/icons/pause-24.svg'
import playCircleIcon from '../../../assets/icons/play-circle.svg'
import { MaskIcon } from '../../../shared/ui/MaskIcon'
import { cn } from '../../../shared/utils/cn'
import { formatPlaybackTime } from '../../player/models/player'
import { waveHeightAt } from '../../player/models/waveform'
import { SnippetOpenSpotify } from '../../player/views/SnippetOpenSpotify'
import { SNIPPET_PREVIEW_NOTICE } from '../../player/views/SnippetPlayer'
import { PICKER_PLAY_KEY, useSnippetPicker } from '../controllers/useSnippetPicker'
import { canPickSnippet, snippetSecondsLabel, type ReviewSnippet } from '../models/snippet'

/** Paso de las barras: las de Figma miden ~13 px con 4 px de separación. */
const BAR_PITCH = 17
const BAR_GAP = 4

const CARD = 'flex w-full flex-col gap-2 rounded-lg border border-line p-3'
const HEADING = 'text-[13px] leading-[1.4] font-semibold text-fg'

/** Alturas de las barras del Waveform de Figma (AudioSnippetPicker-03), para la plantilla. */
const TEMPLATE_WAVE = [8, 26, 16, 8, 32, 28, 26, 26, 28, 32, 8, 16, 26, 8, 22, 8, 26, 16, 8, 32, 28, 26, 26, 28, 32, 8, 16, 26, 8, 22, 8, 26, 16, 8, 32, 28, 26, 26, 28, 32]

interface AudioSnippetPickerProps {
  /** Canción reseñada; null sin objetivo o si es álbum o artista. */
  song: { spotifyId: string; durationMs: number | null; title: string } | null
  /** Hay otro tipo de objetivo elegido (álbum o artista). */
  notSong: boolean
  value: ReviewSnippet | null
  onChange: (snippet: ReviewSnippet | null) => void
  /** La reseña no tiene texto todavía: el fragmento se guarda con el texto. */
  withoutText: boolean
  disabled: boolean
}

/**
 * AudioSnippetPicker (Figma · 14296:6377, "Elige tus 30 segundos"; REV-03). Sin canción que admita
 * fragmento se muestra la plantilla de Figma desactivada con el motivo.
 */
export function AudioSnippetPicker({ song, notSong, value, onChange, withoutText, disabled }: AudioSnippetPickerProps) {
  if (!song || !canPickSnippet(song.durationMs)) {
    const reason = notSong
      ? 'Los fragmentos solo se pueden agregar a reseñas de canciones.'
      : !song
        ? 'Elige una canción para escoger un fragmento.'
        : song.durationMs === null
          ? 'No se conoce la duración de esta canción: no se puede elegir un fragmento.'
          : 'Esta canción dura menos de 5 s: no se puede elegir un fragmento.'
    return <PickerTemplate reason={reason} />
  }
  return (
    <SnippetPickerControl
      spotifyId={song.spotifyId}
      trackMs={song.durationMs}
      title={song.title}
      value={value}
      onChange={onChange}
      withoutText={withoutText}
      disabled={disabled}
    />
  )
}

function PickerTemplate({ reason }: { reason: string }) {
  return (
    <div aria-disabled="true" className={cn(CARD, 'opacity-60')}>
      <div className="flex w-full items-center justify-between">
        <p className={HEADING}>Elige tus 30 segundos</p>
        <MaskIcon src={playCircleIcon} size={24} className="bg-fg" />
      </div>
      <div aria-hidden="true" className="relative flex h-10 w-full items-center gap-1">
        {TEMPLATE_WAVE.map((height, index) => (
          <span key={index} className={cn('min-w-px flex-1 rounded-[2px]', index >= 9 && index <= 30 ? 'bg-fg' : 'bg-line')} style={{ height }} />
        ))}
        <span className="absolute top-0 left-[22%] h-10 w-[1%] rounded-[2px] bg-fg" />
        <span className="absolute top-0 left-[77%] h-10 w-[1%] rounded-[2px] bg-fg" />
      </div>
      <div className="flex w-full items-start justify-between text-xs leading-[1.4]">
        <p className="whitespace-pre text-fg">Inicio   0:00</p>
        <p className="text-fg-placeholder">30 s</p>
        <p className="whitespace-pre text-fg">Fin   0:30</p>
      </div>
      <p className="text-[11px] leading-[1.4] text-fg-placeholder">{reason}</p>
    </div>
  )
}

interface ControlProps {
  spotifyId: string
  trackMs: number
  title: string
  value: ReviewSnippet | null
  onChange: (snippet: ReviewSnippet | null) => void
  withoutText: boolean
  disabled: boolean
}

function SnippetPickerControl({ spotifyId, trackMs, title, value, onChange, withoutText, disabled }: ControlProps) {
  const { selection, msPerPx, stripWidth, playing, progress, preview, error, openSpotify, chosen, startDrag, onDragMove, endDrag, onHandleKey, togglePlay, clear, attachViewport } =
    useSnippetPicker(spotifyId, trackMs, value, onChange)
  const endMs = selection.startMs + selection.durationMs
  const left = selection.startMs / msPerPx
  const right = endMs / msPerPx
  const playedUntil = selection.startMs + selection.durationMs * progress
  const barCount = stripWidth > 0 ? Math.floor(stripWidth / BAR_PITCH) : 0

  /** Borde de la selección (Start/End handle de Figma: barra de 40 de alto); el área táctil es de 24 (40 en el celular). */
  const handle = ({ drag, label, atPx, valueMs, maxMs }: { drag: 'start' | 'end'; label: string; atPx: number; valueMs: number; maxMs: number }) => (
    <span
      role="slider"
      data-drag={drag}
      tabIndex={0}
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={Math.round(maxMs / 1000)}
      aria-valuenow={Math.round(valueMs / 1000)}
      aria-valuetext={formatPlaybackTime(valueMs)}
      onPointerDown={startDrag}
      onPointerMove={onDragMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onKeyDown={onHandleKey(drag)}
      className="absolute top-0 flex h-10 w-10 -translate-x-1/2 md:w-6 cursor-ew-resize touch-none justify-center rounded focus-visible:outline-2 focus-visible:outline-fg"
      style={{ left: atPx }}
    >
      <span className="h-10 w-1.5 rounded-[2px] bg-fg" />
    </span>
  )

  return (
    <div className={cn(CARD, disabled && 'pointer-events-none opacity-60')}>
      <div className="flex w-full items-center justify-between">
        <p className={HEADING}>Elige tus 30 segundos</p>
        <button
          type="button"
          onClick={togglePlay}
          aria-label={playing ? 'Detener el fragmento' : `Escuchar el fragmento elegido de ${title}`}
          className="flex size-11 cursor-pointer items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg md:size-6"
        >
          {/*
            En el celular el botón mide 44 px con el icono de 32 (2026-12-15); en escritorio, 24 (Figma).
            `!` porque MaskIcon fija el tamaño en línea.
          */}
          <MaskIcon src={playing ? pauseIcon : playCircleIcon} size={32} className="bg-fg md:size-6!" />
        </button>
      </div>

      {/* Range selection: la tira es toda la canción y se desplaza a los lados; los bordes se arrastran. */}
      <div ref={attachViewport} className="no-scrollbar w-full touch-pan-x overflow-x-auto">
        <div className="relative h-10" style={{ width: stripWidth }}>
          <div aria-hidden="true" className="absolute inset-0 flex items-center">
            {Array.from({ length: barCount }, (_, index) => {
              const atMs = (index * BAR_PITCH + BAR_PITCH / 2) * msPerPx
              const inside = atMs >= selection.startMs && atMs <= endMs
              return (
                <span
                  key={index}
                  className={cn(
                    'shrink-0 rounded-[2px] transition-colors',
                    !inside ? 'bg-line' : playing && atMs > playedUntil ? 'bg-fg/35' : 'bg-fg',
                  )}
                  style={{ width: BAR_PITCH - BAR_GAP, marginRight: BAR_GAP, height: waveHeightAt(spotifyId, atMs) }}
                />
              )
            })}
          </div>
          {/* Arrastrar el tramo lo mueve sin cambiar su duración. */}
          <div
            aria-hidden="true"
            data-drag="move"
            onPointerDown={startDrag}
            onPointerMove={onDragMove}
            onPointerUp={endDrag}
            onPointerCancel={endDrag}
            className="absolute top-0 h-10 cursor-grab touch-none active:cursor-grabbing"
            style={{ left, width: right - left }}
          />
          {handle({ drag: 'start', label: 'Inicio del fragmento', atPx: left, valueMs: selection.startMs, maxMs: trackMs })}
          {handle({ drag: 'end', label: 'Fin del fragmento', atPx: right, valueMs: endMs, maxMs: trackMs })}
        </div>
      </div>

      <div className="flex w-full items-start justify-between text-xs leading-[1.4] tabular-nums">
        <p className="whitespace-pre text-fg">Inicio   {formatPlaybackTime(selection.startMs)}</p>
        <p className="text-fg-placeholder">{snippetSecondsLabel(selection.durationMs)}</p>
        <p className="whitespace-pre text-fg">Fin   {formatPlaybackTime(endMs)}</p>
      </div>

      {/* Fuera de Figma (2026-12-12): estado del fragmento, avisos y "Quitar". */}
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] leading-[1.4]">
        {preview && <p className="text-accent">{SNIPPET_PREVIEW_NOTICE}</p>}
        {openSpotify !== null && (
          <SnippetOpenSpotify
            request={{ key: PICKER_PLAY_KEY, spotifyId, startMs: selection.startMs, durationMs: selection.durationMs }}
            message={openSpotify}
          />
        )}
        {error && <p className="text-accent">{error}</p>}
        {chosen ? (
          <>
            <p className="text-fg-placeholder">
              {withoutText ? 'El fragmento se guarda junto con el texto de tu reseña.' : 'El fragmento se publica con tu reseña.'}
            </p>
            <button
              type="button"
              onClick={clear}
              className="cursor-pointer rounded text-fg-muted underline hover:text-fg focus-visible:outline-2 focus-visible:outline-fg"
            >
              Quitar fragmento
            </button>
          </>
        ) : (
          <p className="text-fg-placeholder">Mueve los bordes o desliza la canción para elegir. Sin elegir, la reseña se publica sin fragmento.</p>
        )}
      </div>
    </div>
  )
}

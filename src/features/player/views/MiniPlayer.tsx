import { Link } from 'react-router'
import chevronUpIcon from '../../../assets/icons/chevron-up-20.svg'
import xIcon from '../../../assets/icons/x-16.svg'
import { MaskIcon } from '../../../shared/ui/MaskIcon'
import { cn } from '../../../shared/utils/cn'
import { songPath, spotifyUrl } from '../../catalog/models/catalogPaths'
import { SETTINGS_PATH } from '../../settings/models/settings'
import { usePlayer } from '../controllers/playerContext'
import { SDK_DEVICE_NAME } from '../infrastructure/sdkEngine'
import { useOpenSongPage } from '../controllers/useOpenSongPage'
import { formatPlaybackTime } from '../models/player'
import { FinishButton, ICON_BUTTON, PlayPauseButton, ProgressBar, RestartButton, VolumeControl } from './PlayerControls'
import { PlayerSheet } from './PlayerSheet'

/**
 * Botón pequeño de Figma (Variant=Button, alto 32) para los avisos con decisión; en el celular mide
 * 44 de alto para tocarlo con facilidad (2026-12-15).
 */
const SWITCH_BUTTON =
  'flex h-11 md:h-8 cursor-pointer items-center justify-center rounded-lg px-3 text-sm leading-[1.4] font-medium whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg'

function Artwork({ url, className }: { url: string | null; className: string }) {
  return (
    <span className={cn('block shrink-0 overflow-hidden rounded bg-surface-input-disabled', className)}>
      {url && <img src={url} alt="" className="size-full object-cover" />}
    </span>
  )
}

/**
 * Carátula + título y artista de la canción que suena. Con canción, todo el bloque abre su ficha
 * (petición del propietario, 2026-11-15); la música sigue al navegar (PlayerProvider vive en App).
 */
function NowPlaying({ title, artist, artworkClass, className }: { title: string; artist: string; artworkClass: string; className: string }) {
  const { state } = usePlayer()
  const { open, opening } = useOpenSongPage()
  const track = state.track
  const content = (
    <>
      <Artwork url={track?.imageUrl ?? null} className={artworkClass} />
      <span className="flex min-w-0 flex-1 flex-col gap-0.5 leading-[1.4]">
        <span className="truncate text-[13px] font-semibold text-fg group-hover:underline">{title}</span>
        <span className="truncate text-[11px] text-fg-placeholder">{artist}</span>
      </span>
    </>
  )
  if (!track?.spotifyId) return <div className={cn('flex min-w-0 items-center gap-3', className)}>{content}</div>
  return (
    <Link
      to={songPath(track.spotifyId)}
      onClick={(event) => open(event, track)}
      aria-label={`Abrir la ficha de ${track.title}`}
      aria-busy={opening || undefined}
      className={cn('group flex min-w-0 items-center gap-3 rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg', opening && 'cursor-progress', className)}
    >
      {content}
    </Link>
  )
}

/** X: 24 px en escritorio (Figma); en el celular, 44 px con el icono de 20 (2026-12-15). */
function CloseButton({ className = 'size-6', iconSize = 16 }: { className?: string; iconSize?: number }) {
  const { close } = usePlayer()
  return (
    <button type="button" onClick={close} aria-label="Cerrar reproductor" className={cn(ICON_BUTTON, className)}>
      <MaskIcon src={xIcon} size={iconSize} className="bg-fg" />
    </button>
  )
}

/**
 * MiniPlayer (Figma · MiniPlayer 14296:15106): escritorio MiniPlayer-03 (14296:14648, alto 76) y
 * móvil MiniPlayer-04 (14296:14924, alto 62). Va al pie de las pantallas con sesión, encima de la
 * BottomBar en móvil. Fuera de Figma (propuestas aprobadas el 2026-11-13): el control de volumen
 * junto al icono volume-2 en escritorio, el aviso sin Spotify Premium y la vista ampliada.
 */
export function MiniPlayer() {
  const { state, setExpanded, confirmSwitch, cancelSwitch, playPreview, playOn } = usePlayer()
  if (!state.visible) return null

  if (state.pendingSwitch) {
    const { deviceName } = state.pendingSwitch
    const where = deviceName === SDK_DEVICE_NAME ? 'otra pestaña de Junkbox' : `«${deviceName}»`
    // Con Spotify Connect la música pasa a la app de Spotify de este teléfono o tableta.
    const here = state.mode === 'connect' ? 'este dispositivo' : 'esta pestaña'
    return (
      <section aria-label="Reproductor" className="border-t border-line bg-surface-nav">
        <div role="alertdialog" aria-labelledby="player-switch-text" className="flex min-h-[60px] flex-wrap items-center gap-x-3 gap-y-2 px-4 py-2 md:min-h-[76px] md:flex-nowrap md:px-8 xl:px-16">
          <p id="player-switch-text" className="min-w-0 flex-1 basis-full text-[13px] leading-[1.4] text-fg md:basis-auto">
            Ya tienes música sonando en {where}. ¿Quieres cambiarla a {here}?
          </p>
          <div className="ml-auto flex shrink-0 items-center gap-2">
            <button type="button" onClick={cancelSwitch} className={SWITCH_BUTTON + ' border border-line bg-surface-quickplay text-fg'}>
              Cancelar
            </button>
            <button type="button" onClick={confirmSwitch} autoFocus className={SWITCH_BUTTON + ' border border-action bg-action text-on-action'}>
              Cambiar aquí
            </button>
          </div>
        </div>
      </section>
    )
  }

  if (state.notice) {
    const appSpotifyId = state.notice.kind === 'no-device' ? (state.notice.spotifyId ?? null) : null
    const otherDevice = state.notice.otherDevice ?? null
    return (
      <section aria-label="Reproductor" className="border-t border-line bg-surface-nav">
        <div role="status" className="flex min-h-[60px] items-center gap-3 px-4 py-2 md:min-h-[76px] md:px-8 xl:px-16">
          {/* En móvil los botones van debajo del texto para que el aviso se lea completo. */}
          <div className="flex min-w-0 flex-1 flex-col gap-2 md:flex-row md:items-center md:gap-3">
            <p
              className={cn(
                'min-w-0 flex-1 text-[13px] leading-[1.4]',
                state.notice.kind === 'unlinked' || state.notice.kind === 'no-access' ? 'text-accent' : 'text-fg',
              )}
            >
              {state.notice.message}{' '}
              {(state.notice.kind === 'unlinked' || state.notice.kind === 'not-premium' || state.notice.kind === 'no-preview') && (
                <Link to={SETTINGS_PATH} className="rounded font-semibold whitespace-nowrap text-link underline focus-visible:outline-2 focus-visible:outline-fg">
                  Ir a Configuración
                </Link>
              )}
            </p>
            {appSpotifyId && (
              <div className="flex shrink-0 flex-wrap gap-2">
                {/*
                  Spotify Connect con la app dormida (2026-11-19): abre la canción en la app de Spotify
                  (en otra pestaña, para que Junkbox siga abierto); al volver, PlayerProvider la toma.
                  Sin la app (2026-12-12): la vista previa de 30 s de Deezer en la pestaña.
                */}
                <a
                  href={spotifyUrl('song', appSpotifyId)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={SWITCH_BUTTON + ' border border-action bg-action text-on-action'}
                >
                  Abrir en Spotify
                </a>
                {/* Spotify suena en otro dispositivo de la cuenta (por ejemplo, la computadora): ahí (2026-12-15). */}
                {otherDevice && (
                  <button
                    type="button"
                    onClick={() => playOn(appSpotifyId, otherDevice)}
                    className={SWITCH_BUTTON + ' border border-line text-fg hover:bg-surface-input-disabled'}
                  >
                    Reproducir en «{otherDevice.deviceName}»
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => playPreview(appSpotifyId)}
                  className={SWITCH_BUTTON + ' border border-line text-fg hover:bg-surface-input-disabled'}
                >
                  Escuchar 30 s aquí
                </button>
              </div>
            )}
          </div>
          <CloseButton className="size-11 md:size-6" />
        </div>
      </section>
    )
  }

  const title = state.track?.title ?? 'Preparando el reproductor…'
  const artist = state.track?.artist ?? 'Spotify'
  const expandButton = (iconSize: number, className: string) => (
    <button type="button" onClick={() => setExpanded(true)} aria-label="Ampliar reproductor" aria-haspopup="dialog" className={cn(ICON_BUTTON, className)}>
      <MaskIcon src={chevronUpIcon} size={iconSize} className="bg-fg" />
    </button>
  )

  return (
    <>
      {/*
        Tocar una zona vacía del MiniPlayer abre la vista ampliada (petición del propietario,
        2026-12-12). Los botones, enlaces y la barra hacen lo suyo; con teclado está la flecha.
      */}
      {/* oxlint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions */}
      <section
        aria-label="Reproductor"
        aria-busy={state.loading || undefined}
        onClick={(event) => {
          if (!(event.target instanceof Element) || event.target.closest('a, button, input, [role="slider"]')) return
          setExpanded(true)
        }}
        className="cursor-pointer border-t border-line bg-surface-nav"
      >
        {/*
          Vista previa de 30 s (PLAY-01, 2026-12-12; no está en Figma): una línea en naranja con el
          motivo y el enlace a Configuración, encima de los controles.
        */}
        {state.mode === 'preview' && state.previewMessage && (
          <p role="status" className="px-4 pt-2 text-[11px] leading-[1.4] text-accent md:px-8 xl:px-16">
            {state.previewMessage}{' '}
            <Link to={SETTINGS_PATH} className="rounded font-semibold whitespace-nowrap underline focus-visible:outline-2 focus-visible:outline-fg">
              Ir a Configuración
            </Link>
          </p>
        )}
        {/*
          Móvil (MiniPlayer-04): artwork, título y artista, pausa, flecha y cerrar; progreso abajo. Los
          botones miden 44 px y la barra 4 px de grosor para tocarlos con facilidad (petición del
          propietario, 2026-12-15; Figma: artwork 36, botones de 24 a 28 y barra de 2 px).
        */}
        <div className="md:hidden">
          <div className="flex h-16 items-center gap-1 pr-2 pl-4">
            <NowPlaying title={title} artist={artist} artworkClass="size-10" className="mr-2 flex-1" />
            <PlayPauseButton size={28} className="size-11" />
            {expandButton(24, 'size-11')}
            <CloseButton className="size-11" iconSize={20} />
          </div>
          <div className="flex h-6 items-center">
            <ProgressBar thickness={4} className="w-full" />
          </div>
        </div>

        {/* Escritorio (MiniPlayer-03): alto 76, padding 64, separación 12. */}
        <div className="hidden h-[76px] items-center gap-3 md:flex md:px-8 xl:px-16">
          {/* Artwork 44 + "Now playing" de 260 (Figma). */}
          <NowPlaying title={title} artist={artist} artworkClass="size-11" className="w-[216px] shrink-0 lg:w-[316px]" />
          <RestartButton className="size-6" />
          <PlayPauseButton className="size-7" />
          <FinishButton className="size-6" />
          <span className="text-[11px] leading-[1.4] text-fg-placeholder tabular-nums">{formatPlaybackTime(state.positionMs)}</span>
          <ProgressBar thickness={3} className="min-w-0 flex-1" />
          <span className="text-[11px] leading-[1.4] text-fg-placeholder tabular-nums">{formatPlaybackTime(state.durationMs)}</span>
          <VolumeControl sliderClassName="w-20 lg:w-24" />
          {expandButton(20, 'size-6')}
          <CloseButton />
        </div>
      </section>
      {state.expanded && <PlayerSheet />}
    </>
  )
}

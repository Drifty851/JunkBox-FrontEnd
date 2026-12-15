import { spotifyUrl } from '../../catalog/models/catalogPaths'
import { useOptionalPlayer } from '../controllers/playerContext'
import type { SnippetRequest } from '../models/player'

/** Botón de los avisos del fragmento (mismo estilo que los del MiniPlayer; 44 de alto en el celular). */
const BUTTON =
  'flex h-11 md:h-8 cursor-pointer items-center justify-center rounded-lg px-3 text-xs leading-[1.4] font-medium whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg'

interface SnippetOpenSpotifyProps {
  request: SnippetRequest
  message: string
}

/**
 * Fragmento con Spotify Premium pero sin la app activa (celular, 2026-12-13): en lugar de la vista
 * previa se ofrece abrir la canción en Spotify (al volver, PlayerProvider pide el tramo exacto) o
 * escuchar la vista previa de 30 s aquí.
 */
export function SnippetOpenSpotify({ request, message }: SnippetOpenSpotifyProps) {
  const player = useOptionalPlayer()
  return (
    <div role="status" className="flex w-full flex-col gap-2">
      <p className="text-[11px] leading-[1.4] text-accent">{message}</p>
      <div className="flex flex-wrap gap-2">
        <a
          href={spotifyUrl('song', request.spotifyId)}
          target="_blank"
          rel="noopener noreferrer"
          className={BUTTON + ' border border-action bg-action text-on-action'}
        >
          Abrir en Spotify
        </a>
        <button
          type="button"
          onClick={() => player?.playSnippet(request, { preview: true })}
          className={BUTTON + ' border border-line text-fg'}
        >
          Escuchar 30 s aquí
        </button>
      </div>
    </div>
  )
}

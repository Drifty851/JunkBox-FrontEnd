import { useEffect, useState } from 'react'
import type { ArtistDetail } from '../../music/models/catalog.types'
import { catalogService } from '../../music/services/catalogService'

/** Cada cuánto se vuelve a pedir el detalle mientras se sincroniza (el backend sugiere 5–10 s). */
const POLL_MS = 6000
/** Tope de consultas (unos 2 minutos): un artista grande tarda unos 30 s. */
const MAX_POLLS = 20

/**
 * CAT-01: al abrir un artista, el backend sincroniza su discografía en segundo plano y el detalle
 * trae `discography.status: "syncing"`. Mientras dure, vuelve a pedir el detalle cada 6 s y, cuando
 * deja de sincronizarse, llama a `onFinished` (para recargar /albums y /tracks). Devuelve el último
 * detalle recibido (con los contadores de ART-01 actualizados), o `artist` si no hubo consultas.
 * Los errores de red se ignoran: la ficha ya muestra lo que había.
 */
export function useDiscographySync(artist: ArtistDetail | null, onFinished: () => void): ArtistDetail | null {
  const [latest, setLatest] = useState<ArtistDetail | null>(null)
  const current = latest && artist && latest.id === artist.id ? latest : artist
  const syncing = current?.discography?.status === 'syncing'
  const artistId = current?.id ?? null

  useEffect(() => {
    if (!syncing || artistId === null) return
    const controller = new AbortController()
    let polls = 0
    const timer = window.setInterval(() => {
      polls += 1
      if (polls > MAX_POLLS) {
        window.clearInterval(timer)
        return
      }
      catalogService
        .getArtist(artistId, controller.signal)
        .then((detail) => {
          setLatest(detail)
          if (detail.discography?.status !== 'syncing') {
            window.clearInterval(timer)
            onFinished()
          }
        })
        .catch(() => undefined)
    }, POLL_MS)
    return () => {
      window.clearInterval(timer)
      controller.abort()
    }
  }, [syncing, artistId, onFinished])

  return current
}

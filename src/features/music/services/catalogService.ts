import { authService } from '../../auth/services/authService'
import { musicApi } from '../infrastructure/musicApi'
import type { Album, AlbumDetail, ArtistDetail, TrackDetail, TrackSummary } from '../models/catalog.types'

/**
 * Catálogo para las fichas de Canción, Álbum y Artista (2026-12-04, decisión del propietario).
 * El backend guarda y completa la discografía por su cuenta (SEARCH-02): GET /music/albums/{id}
 * completa las canciones que falten y GET /music/artists/{id}/albums|tracks traen lo del artista
 * (de Spotify, cada 7 días). Sustituye a la "cascada" del navegador (búsquedas para llenar la
 * base, decisión del 2026-11-06), que ya no hace falta.
 */

/** Máximo de álbumes y canciones por artista que admite el backend. */
const DISCOGRAPHY_LIMIT = 50

const normalize = (text: string) => text.trim().toLocaleLowerCase('es')

const call = <T>(request: (token: string) => Promise<T>) => authService.withAccessToken(request)

/** El álbum no tiene en la base todas sus canciones (el backend no pudo completarlas). */
export function isAlbumIncomplete(album: AlbumDetail): boolean {
  return album.total_tracks !== null && album.tracks.length < album.total_tracks
}

/** Discografía de un artista: lanzamientos y canciones, cada uno con su `ratings`. */
export interface ArtistDiscography {
  /** Álbumes y sencillos, del más reciente al más antiguo. */
  albums: Album[]
  /** Canciones del artista, de la más a la menos popular. */
  tracks: TrackSummary[]
}

/**
 * Casos de uso del catálogo para las fichas. Todas las llamadas usan
 * `authService.withAccessToken()` (renovación del token compartida).
 */
export const catalogService = {
  getTrack(id: string, signal?: AbortSignal): Promise<TrackDetail> {
    return call((token) => musicApi.getTrack(id, token, signal))
  },

  getAlbum(id: string, signal?: AbortSignal): Promise<AlbumDetail> {
    return call((token) => musicApi.getAlbum(id, token, signal))
  },

  getArtist(id: string, signal?: AbortSignal): Promise<ArtistDetail> {
    return call((token) => musicApi.getArtist(id, token, signal))
  },

  /** Lanzamientos y canciones del artista (dos peticiones en paralelo). */
  async getArtistDiscography(artistId: string, signal?: AbortSignal): Promise<ArtistDiscography> {
    const [albums, tracks] = await Promise.all([
      call((token) => musicApi.getArtistAlbums(artistId, DISCOGRAPHY_LIMIT, token, signal)),
      call((token) => musicApi.getArtistTracks(artistId, DISCOGRAPHY_LIMIT, token, signal)),
    ])
    return { albums, tracks }
  },

  /**
   * Álbum de una canción sin `album_id` (las del CSV): el lanzamiento del mismo artista con el
   * título de la canción (su sencillo). Null si no hay uno así.
   */
  findAlbumForTrack(track: TrackSummary, discography: ArtistDiscography | null): Album | null {
    return discography?.albums.find((album) => normalize(album.title) === normalize(track.track_name)) ?? null
  },
}

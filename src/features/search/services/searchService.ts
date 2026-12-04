import { ApiError } from '../../../shared/api/httpClient'
import { authService } from '../../auth/services/authService'
import { homeService } from '../../home/services/homeService'
import { musicApi } from '../../music/infrastructure/musicApi'
import { catalogService } from '../../music/services/catalogService'
import type { Album, Artist, TrackSummary } from '../../music/models/catalog.types'
import type {
  AlbumResult,
  ArtistResult,
  SearchResults,
  SongResult,
  Suggestion,
} from '../models/search.types'
import { albumPath, artistPath, songPath } from '../../catalog/models/catalogPaths'

type Limits = Record<'track' | 'album' | 'artist', number>

/** Cuántos resultados se piden de cada tipo en el Buscador (el backend admite 1..50). */
const PAGE_LIMITS: Limits = { track: 20, album: 10, artist: 5 }
/** En las sugerencias de la Navbar basta con pocos de cada tipo. */
const SUGGESTION_LIMITS: Limits = { track: 4, album: 4, artist: 4 }
const SUGGESTION_COUNT = 4

const ALBUM_KINDS: Record<string, string> = { album: 'Álbum', single: 'Sencillo', compilation: 'Recopilatorio' }

const normalize = (text: string) => text.trim().toLocaleLowerCase('es')

function toAlbumResult(album: Album): AlbumResult {
  return {
    id: album.id,
    spotifyId: album.spotify_id,
    title: album.title,
    artist: album.artist_name,
    year: album.release_year,
    kind: ALBUM_KINDS[album.album_type] ?? 'Álbum',
    imageUrl: album.image_url,
    rating: album.ratings ?? null,
  }
}

function toArtistResult(artist: Artist): ArtistResult {
  return { id: artist.id, name: artist.name, genre: artist.genres[0] ?? null, imageUrl: artist.image_url, rating: artist.ratings ?? null }
}

function toSongResult(track: TrackSummary): SongResult {
  return {
    spotifyId: track.spotify_id,
    title: track.track_name,
    artist: track.artist_name,
    album: track.album_title ?? null,
    imageUrl: track.album_image_url,
    rating: track.ratings ?? null,
  }
}

/**
 * Relevancia aproximada frente a la consulta (la API no da un puntaje común entre tipos):
 * 3 = igual, 2 = empieza igual, 1 = la contiene, 0 = otra coincidencia del backend.
 */
function relevance(name: string, query: string): number {
  const text = normalize(name)
  const q = normalize(query)
  if (text === q) return 3
  if (text.startsWith(q)) return 2
  return text.includes(q) ? 1 : 0
}

/**
 * Relevancia de una sugerencia: la de su nombre o, si la consulta es exactamente el artista,
 * 2,5 (así "Hoke" muestra al artista y luego sus canciones y álbumes, antes que "Hokey Pokey").
 */
function suggestionScore(title: string, artist: string | null, query: string): number {
  const byArtist = artist !== null && normalize(artist) === normalize(query) ? 2.5 : 0
  return Math.max(relevance(title, query), byArtist)
}

function toSuggestions(results: SearchResults): Suggestion[] {
  const artistOf = new Map<string, string>()
  // La misma canción puede venir varias veces (sencillo y álbum): se deja la primera.
  const seen = new Set<string>()
  const uniqueSongs = results.songs.filter((song) => {
    const id = `${normalize(song.title)}|${normalize(song.artist)}`
    if (seen.has(id)) return false
    seen.add(id)
    return true
  })
  const songs = uniqueSongs.map<Suggestion>((song) => ({
    key: `track:${song.spotifyId}`,
    kind: 'Canción',
    title: song.title,
    subtitle: `Canción · ${song.artist}`,
    imageUrl: song.imageUrl,
    shape: 'square',
    to: songPath(song.spotifyId),
    target: { type: 'song', id: song.spotifyId },
  }))
  results.songs.forEach((song) => artistOf.set(`track:${song.spotifyId}`, song.artist))
  const albums = results.albums.map<Suggestion>((album) => ({
    key: `album:${album.id}`,
    kind: 'Álbum',
    title: album.title,
    subtitle: `${album.kind} · ${album.artist}`,
    imageUrl: album.imageUrl,
    shape: 'square',
    to: albumPath(album.id),
    target: { type: 'album', id: album.id },
  }))
  results.albums.forEach((album) => artistOf.set(`album:${album.id}`, album.artist))
  const artists = results.artists.map<Suggestion>((artist) => ({
    key: `artist:${artist.id}`,
    kind: 'Artista',
    title: artist.name,
    subtitle: 'Artista',
    imageUrl: artist.imageUrl,
    shape: 'circle',
    to: artistPath(artist.id),
    target: { type: 'artist', id: artist.id },
  }))

  // Se intercalan los tipos (cada lista ya viene ordenada por el backend) y después se ordena,
  // de forma estable, por relevancia: así ganan las coincidencias exactas de cualquier tipo.
  const interleaved: Suggestion[] = []
  for (let index = 0; index < Math.max(songs.length, albums.length, artists.length); index++) {
    for (const list of [artists, songs, albums]) if (list[index]) interleaved.push(list[index])
  }
  const scored = interleaved.map((item) => ({
    item,
    score: suggestionScore(item.title, artistOf.get(item.key) ?? null, results.query),
  }))
  scored.sort((a, b) => b.score - a.score)
  return scored.slice(0, SUGGESTION_COUNT).map(({ item }) => item)
}

/** Recomendaciones del Buscador vacío: canciones de /home y, de ellas, hasta 6 álbumes y artistas. */
const RECOMMENDED_TRACKS = 30
const RECOMMENDED_GROUP = 6
/** Canciones cuyo detalle se pide para enlazar álbumes y artistas (TEMPORAL hasta HOME-07). */
const RECOMMENDED_LOOKUPS = 12

/** Casos de uso del Buscador. */
export const searchService = {
  /**
   * Busca canciones, álbumes y artistas en paralelo (tres llamadas a GET /music/search).
   * Si un tipo falla, los demás se muestran igual. Un 401 se propaga para cerrar la sesión,
   * y si fallan los tres se propaga el primer error.
   */
  async search(query: string, signal?: AbortSignal, limits: Limits = PAGE_LIMITS): Promise<SearchResults> {
    const call = <T extends 'track' | 'album' | 'artist'>(type: T) =>
      authService.withAccessToken((token) => musicApi.search({ q: query, type, limit: limits[type] }, token, signal))

    const [tracks, albums, artists] = await Promise.allSettled([call('track'), call('album'), call('artist')])
    const failures = [tracks, albums, artists].flatMap((result) => (result.status === 'rejected' ? [result.reason] : []))

    const unauthorized = failures.find((error) => error instanceof ApiError && error.status === 401)
    if (unauthorized) throw unauthorized
    if (failures.length === 3) throw failures[0]

    const albumList = albums.status === 'fulfilled' ? albums.value.results : []
    return {
      query,
      songs: tracks.status === 'fulfilled' ? tracks.value.results.map(toSongResult) : [],
      albums: albumList.map(toAlbumResult),
      artists: artists.status === 'fulfilled' ? artists.value.results.map(toArtistResult) : [],
    }
  },

  /** Las 4 mejores coincidencias de cualquier tipo, para el buscador de la Navbar. */
  async suggest(query: string, signal?: AbortSignal): Promise<Suggestion[]> {
    return toSuggestions(await searchService.search(query, signal, SUGGESTION_LIMITS))
  },

  /**
   * Buscador vacío (decisión del propietario, 2026-12-04): las recomendaciones de GET /home con la
   * forma de una búsqueda. Canciones tal cual; álbumes y artistas, los de esas canciones (únicos,
   * hasta RECOMMENDED_GROUP). /home no trae la calificación de álbumes ni artistas: van sin estrella.
   */
  async getRecommendedResults(signal?: AbortSignal): Promise<SearchResults> {
    const tracks = await homeService.getRecommendations(RECOMMENDED_TRACKS, signal)
    // TEMPORAL hasta HOME-07: /home no envía album_id ni artist_id; se leen del detalle de las
    // primeras canciones (GET /music/tracks/{id}, en paralelo). Si una falla, se omite.
    const details = await Promise.allSettled(
      tracks.slice(0, RECOMMENDED_LOOKUPS).map((track) => catalogService.getTrack(track.spotify_id, signal)),
    )
    for (const [index, result] of details.entries()) {
      if (result.status !== 'fulfilled') continue
      const { album_id, artist_id } = result.value
      tracks[index] = { ...tracks[index], album_id: tracks[index].album_id ?? album_id, artist_id: tracks[index].artist_id ?? artist_id }
    }
    const albums = new Map<string, AlbumResult>()
    const artists = new Map<string, ArtistResult>()
    for (const track of tracks) {
      if (track.album_id && track.album_title && albums.size < RECOMMENDED_GROUP && !albums.has(track.album_id)) {
        albums.set(track.album_id, {
          id: track.album_id,
          spotifyId: '',
          title: track.album_title,
          artist: track.artist_name,
          year: track.year,
          kind: 'Álbum',
          imageUrl: track.album_image_url,
          rating: null,
        })
      }
      if (track.artist_id && artists.size < RECOMMENDED_GROUP && !artists.has(track.artist_id)) {
        artists.set(track.artist_id, { id: track.artist_id, name: track.artist_name, genre: track.genre, imageUrl: track.artist_image_url, rating: null })
      }
    }
    return { query: '', songs: tracks.map(toSongResult), albums: [...albums.values()], artists: [...artists.values()] }
  },
}

/**
 * Tipos del contrato del catálogo musical del backend (compartidos por Inicio y Buscador).
 * Fuente: internal/core/domain/music.go (Track, TrackDetail, AudioFeatures, Artist, Album)
 * y README del backend §API REST (búsqueda y detalle de canción, artista y álbum).
 * Los campos `null` no están disponibles para ese elemento.
 */

/** domain.Track: canción en listados (búsqueda, pistas de un álbum). */
export interface TrackSummary {
  /** ID entero local (depende del orden de carga del catálogo). */
  id: number
  /** ID de Spotify (base62, 22 caracteres). Estable entre cargas del catálogo. */
  spotify_id: string
  track_name: string
  artist_name: string
  /** Solo viene si la canción tiene álbum en el catálogo (omitempty). */
  album_title?: string
  /** UUID local del álbum y del artista (domain.Track); null en las canciones del CSV sin enlazar. */
  album_id?: string | null
  artist_id?: string | null
  /** Portada del álbum (commit 9e0794d); null si el backend aún no la conoce. */
  album_image_url: string | null
  /** Foto del artista principal (commit 9e0794d); null si aún no se conoce. */
  artist_image_url: string | null
  year: number | null
  genre: string | null
  popularity: number | null
  duration_ms: number | null
  has_embedding: boolean
  pending_embedding: boolean
  /**
   * Vista previa de 30 s (PLAY-01): enlace estable del backend que redirige al MP3 de Deezer, o null
   * si la canción no tiene. Opcional mientras el backend desplegado no lo envíe.
   */
  preview_url?: string | null
  /** En búsqueda, discografía, pistas de un álbum y /home (SEARCH-03); no en `target.summary`. */
  ratings?: RatingSummary
}

/** domain.AudioFeatures: atributos acústicos (los de FreqBlog dejan algunos en null). */
export interface AudioFeatures {
  danceability: number | null
  energy: number | null
  key: number | null
  loudness: number | null
  mode: number | null
  speechiness: number | null
  acousticness: number | null
  instrumentalness: number | null
  liveness: number | null
  valence: number | null
  tempo: number | null
  time_signature: number | null
}

/** domain.TrackDetail: respuesta de GET /music/tracks/{id}. */
export interface TrackDetail extends TrackSummary {
  artist_id: string | null
  album_id: string | null
  isrc: string | null
  audio_features: AudioFeatures | null
  ratings: RatingSummary
}

/** Claves del reparto de votos: las 10 medias estrellas (RATE-01). */
export type RatingKey = '0.5' | '1' | '1.5' | '2' | '2.5' | '3' | '3.5' | '4' | '4.5' | '5'

/**
 * Resumen de calificaciones (commit 6d77d4d). `average` es null mientras no haya votos.
 * `distribution` (RATE-01) solo viene en el detalle de canción, álbum y artista: siempre las 10
 * claves, con 0 si no hay votos. Los listados y `target.summary` no lo traen.
 */
export interface RatingSummary {
  count: number
  average: number | null
  distribution?: Record<RatingKey, number>
}

/** domain.Artist: resultado de búsqueda `type=artist`. El detalle añade `ratings`. */
export interface Artist {
  /** UUID local. */
  id: string
  spotify_id: string | null
  name: string
  genres: string[]
  popularity: number | null
  /** Solo existe si el artista llegó desde Spotify. */
  image_url: string | null
  created_at: string
  /** En los listados (SEARCH-03); no en `target.summary`. */
  ratings?: RatingSummary
}

/** domain.Album: resultado de búsqueda `type=album`. */
export interface Album {
  /** UUID local. */
  id: string
  spotify_id: string
  title: string
  artist_id: string | null
  artist_name: string
  release_year: number | null
  /** "album" | "single" | "compilation" (valor de Spotify). */
  album_type: string
  image_url: string | null
  total_tracks: number | null
  created_at: string
  /** En los listados (SEARCH-03); no en `target.summary`. */
  ratings?: RatingSummary
}

/**
 * GET /music/albums/{id}: `tracks` solo trae las canciones que ya están en la base (el backend
 * lo omite si no hay ninguna; `musicApi.getAlbum` lo normaliza a []).
 */
export interface AlbumDetail extends Album {
  ratings: RatingSummary
  tracks: TrackSummary[]
}

/** Estado de la sincronización de la discografía con Spotify (CAT-01). */
export interface DiscographySync {
  status: 'idle' | 'syncing' | 'done' | 'failed'
  synced_at: string | null
}

/**
 * GET /music/artists/{id}. `releases_count` y `tracks_count` (ART-01) cuentan en la base los
 * lanzamientos y canciones del artista, sin el tope de 50 de los listados; `discography` (CAT-01)
 * dice si se está sincronizando. Opcionales para tolerar un backend anterior a esos cambios.
 */
export interface ArtistDetail extends Artist {
  ratings: RatingSummary
  releases_count?: number
  tracks_count?: number
  discography?: DiscographySync
}

export type SearchType = 'track' | 'album' | 'artist'

/** Resultado de GET /music/search según `type`. */
export interface SearchResultByType {
  track: TrackSummary
  album: Album
  artist: Artist
}

/** GET /music/search → 200. `spotify_fallback` = no había buenos resultados locales y se consultó Spotify. */
export interface SearchResponse<T extends SearchType> {
  source: 'local_cache' | 'spotify_fallback'
  query: string
  type: T
  count: number
  results: SearchResultByType[T][]
}

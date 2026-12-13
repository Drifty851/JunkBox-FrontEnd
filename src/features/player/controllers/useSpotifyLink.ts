import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router'
import { ApiError } from '../../../shared/api/httpClient'
import { useAuth } from '../../auth/controllers/authContext'
import { authService } from '../../auth/services/authService'
import { parseSpotifyLinkResult, spotifyLinkMessage } from '../models/spotify'
import { spotifyAuthService } from '../services/spotifyAuthService'

/** Aviso de la tarjeta de Spotify en Configuración. */
export interface SpotifyLinkNotice {
  /** `no-access`: la cuenta no está en la lista de usuarios de las apps de Spotify (en naranja). */
  kind: 'success' | 'error' | 'no-access'
  message: string
}

const errorMessage = (error: unknown, fallback: string): string =>
  error instanceof ApiError && error.status === 503 ? 'La vinculación con Spotify no está disponible en el servidor.' : fallback

/**
 * Vinculación con Spotify para Configuración (SPOT-01). El estado sale de `user.spotify`; vincular
 * navega a la URL que da el backend, y al volver (/configuracion?spotify=…&reason=…) se muestra el
 * resultado, se limpia la URL y se refresca el perfil.
 */
export function useSpotifyLink() {
  const { user, updateUser } = useAuth()
  const [params, setParams] = useSearchParams()
  const [starting, setStarting] = useState(false)
  const [unlinking, setUnlinking] = useState(false)
  const [notice, setNotice] = useState<SpotifyLinkNotice | null>(null)

  // Vuelta desde Spotify: mensaje, URL limpia y perfil actualizado (trae `spotify`).
  const spotifyParam = params.get('spotify')
  const reasonParam = params.get('reason')
  useEffect(() => {
    const result = parseSpotifyLinkResult(spotifyParam, reasonParam)
    if (!result) return
    const kind = result.status === 'linked' ? 'success' : result.reason === 'not_allowed' ? 'no-access' : 'error'
    queueMicrotask(() => setNotice({ kind, message: spotifyLinkMessage(result) }))
    setParams(
      (current) => {
        const next = new URLSearchParams(current)
        next.delete('spotify')
        next.delete('reason')
        return next
      },
      { replace: true },
    )
    authService.getCurrentUser().then(updateUser, () => undefined)
  }, [spotifyParam, reasonParam, setParams, updateUser])

  // Al volver con "Atrás" desde Spotify, el navegador restaura la página tal cual (bfcache) y el
  // botón se quedaba en "Abriendo Spotify…": se reinicia al mostrarse de nuevo.
  useEffect(() => {
    const onPageShow = (event: PageTransitionEvent) => {
      if (event.persisted) setStarting(false)
    }
    window.addEventListener('pageshow', onPageShow)
    return () => window.removeEventListener('pageshow', onPageShow)
  }, [])

  async function link() {
    if (!user || starting) return
    setStarting(true)
    setNotice(null)
    try {
      await spotifyAuthService.startLink()
    } catch (error) {
      setStarting(false)
      setNotice({ kind: 'error', message: errorMessage(error, 'No se pudo iniciar la vinculación. Inténtalo de nuevo.') })
    }
  }

  async function unlink() {
    if (!user || unlinking) return
    setUnlinking(true)
    setNotice(null)
    try {
      await spotifyAuthService.unlink()
      updateUser({ ...user, spotify: null })
    } catch (error) {
      setNotice({ kind: 'error', message: errorMessage(error, 'No se pudo desvincular. Inténtalo de nuevo.') })
    } finally {
      setUnlinking(false)
    }
  }

  return {
    /** Cuenta vinculada (`null` si no hay). */
    account: user?.spotify ?? null,
    starting,
    unlinking,
    notice,
    link,
    unlink,
  }
}

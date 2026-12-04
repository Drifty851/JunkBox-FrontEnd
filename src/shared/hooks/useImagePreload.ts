import { useEffect, useState } from 'react'

/** Imágenes ya descargadas en esta visita (para no esperar dos veces la misma). */
const loaded = new Set<string>()

/**
 * Precarga una imagen (al pasar el cursor o tocar un enlace a una ficha), para que la portada
 * ya esté en caché al abrirla. No hace nada si la URL es null o ya se cargó.
 */
export function prefetchImage(url: string | null | undefined): void {
  if (!url || loaded.has(url)) return
  const image = new Image()
  image.onload = () => loaded.add(url)
  image.src = url
}

/** Tiempo máximo que una ficha espera su portada antes de mostrarse igual. */
const MAX_WAIT_MS = 3000

/**
 * true cuando la imagen terminó de cargar (o falló, o pasó MAX_WAIT_MS, o no hay imagen). Las
 * fichas siguen mostrando su esqueleto hasta entonces, para no enseñar la cabecera en gris
 * (decisión del propietario, 2026-12-04).
 */
export function useImagePreload(url: string | null | undefined): boolean {
  const [done, setDone] = useState<string | null>(null)

  useEffect(() => {
    if (!url || loaded.has(url)) return
    let active = true
    const finish = () => {
      if (active) setDone(url)
    }
    const image = new Image()
    image.onload = () => {
      loaded.add(url)
      finish()
    }
    image.onerror = finish
    image.src = url
    const timer = window.setTimeout(finish, MAX_WAIT_MS)
    return () => {
      active = false
      window.clearTimeout(timer)
    }
  }, [url])

  return !url || loaded.has(url) || done === url
}

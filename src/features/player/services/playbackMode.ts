import type { PlaybackMode } from '../models/playback'

/** Lo que pide el Web Playback SDK: Widevine con audio AAC en MP4. */
const WIDEVINE_CONFIG: MediaKeySystemConfiguration[] = [
  { initDataTypes: ['cenc'], audioCapabilities: [{ contentType: 'audio/mp4; codecs="mp4a.40.2"' }] },
]

/** Resultado de elegir el motor. `desktopWithoutDrm`: escritorio sin Widevine (usa Connect). */
export interface PlaybackModeChoice {
  mode: PlaybackMode
  desktopWithoutDrm: boolean
}

async function hasWidevine(): Promise<boolean> {
  if (typeof navigator.requestMediaKeySystemAccess !== 'function') return false
  try {
    await navigator.requestMediaKeySystemAccess('com.widevine.alpha', WIDEVINE_CONFIG)
    return true
  } catch {
    return false
  }
}

/**
 * Motor según el dispositivo (decisión del propietario, 2026-11-19; Widevine, 2026-12-12): el Web
 * Playback SDK solo funciona en navegadores de escritorio con Widevine.
 *  - Puntero principal fino (ratón o trackpad) y Widevine disponible: SDK (Chrome, Edge, y Firefox y
 *    Brave con el contenido protegido activado).
 *  - Sin Widevine (Safari, Firefox o Brave con el DRM apagado) o pantalla táctil como puntero
 *    principal (teléfonos y tabletas, también el iPad aunque se presente como Mac): Connect.
 * Antes solo se miraba si existía EME, y Safari (solo FairPlay) o Firefox con el DRM apagado se
 * quedaban cargando y terminaban pidiendo vincular la cuenta.
 */
export async function detectPlaybackMode(): Promise<PlaybackModeChoice> {
  const finePointer = typeof window.matchMedia === 'function' && window.matchMedia('(pointer: fine)').matches
  if (!finePointer) return { mode: 'connect', desktopWithoutDrm: false }
  return (await hasWidevine()) ? { mode: 'sdk', desktopWithoutDrm: false } : { mode: 'connect', desktopWithoutDrm: true }
}

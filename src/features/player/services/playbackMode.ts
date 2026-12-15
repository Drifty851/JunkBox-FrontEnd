import type { PlaybackMode } from '../models/playback'

/** Lo que pide el Web Playback SDK: Widevine con audio AAC en MP4. */
const WIDEVINE_CONFIG: MediaKeySystemConfiguration[] = [
  { initDataTypes: ['cenc'], audioCapabilities: [{ contentType: 'audio/mp4; codecs="mp4a.40.2"' }] },
]

/**
 * Resultado de elegir el motor. `desktopWithoutDrm`: escritorio sin Widevine (usa Connect).
 * `handheld`: teléfono o tableta (Connect busca la app de Spotify de ese tipo de dispositivo).
 * `tentative`: SDK en Android, que Spotify no soporta oficialmente: si no suena, pasa a Connect.
 */
export interface PlaybackModeChoice {
  mode: PlaybackMode
  desktopWithoutDrm: boolean
  handheld: boolean
  tentative: boolean
}

/** El SDK ya falló en este Android: no se vuelve a intentar (se guarda en el navegador). */
const ANDROID_SDK_KEY = 'junkbox.android-sdk'

export function markAndroidSdkUnsupported(): void {
  try {
    localStorage.setItem(ANDROID_SDK_KEY, 'unsupported')
  } catch {
    // Sin almacenamiento (modo privado): se volverá a intentar la próxima vez.
  }
}

function androidSdkFailedBefore(): boolean {
  try {
    return localStorage.getItem(ANDROID_SDK_KEY) === 'unsupported'
  } catch {
    return false
  }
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
 *  - Android con Widevine (2026-12-15): se intenta el SDK para que suene en la página sin abrir la
 *    app de Spotify; si no arranca o no suena, se usa Connect y no se vuelve a intentar.
 * Antes solo se miraba si existía EME, y Safari (solo FairPlay) o Firefox con el DRM apagado se
 * quedaban cargando y terminaban pidiendo vincular la cuenta.
 */
export async function detectPlaybackMode(): Promise<PlaybackModeChoice> {
  const finePointer = typeof window.matchMedia === 'function' && window.matchMedia('(pointer: fine)').matches
  if (!finePointer) {
    const android = /android/i.test(navigator.userAgent)
    if (android && !androidSdkFailedBefore() && (await hasWidevine())) {
      return { mode: 'sdk', desktopWithoutDrm: false, handheld: true, tentative: true }
    }
    return { mode: 'connect', desktopWithoutDrm: false, handheld: true, tentative: false }
  }
  return (await hasWidevine())
    ? { mode: 'sdk', desktopWithoutDrm: false, handheld: false, tentative: false }
    : { mode: 'connect', desktopWithoutDrm: true, handheld: false, tentative: false }
}

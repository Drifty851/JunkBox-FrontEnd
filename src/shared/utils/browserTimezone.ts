/**
 * Zona horaria IANA del navegador (p. ej. "America/Mazatlan"), para los parámetros `tz` del backend:
 * el feed "Para ti" agrupa por día en esa zona y las recomendaciones se renuevan a la medianoche
 * local (PREF-02). Si el navegador no la da, se omite y el backend usa America/Mazatlan.
 */
export function browserTimezone(): string | undefined {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || undefined
  } catch {
    return undefined
  }
}

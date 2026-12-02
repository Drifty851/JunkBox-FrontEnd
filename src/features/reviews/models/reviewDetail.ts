/** Reseña Completa (Figma 14244:52342 / 14244:52506). `:id` es el UUID de la reseña. */
export const REVIEW_PATH = '/resena/:id'
export const reviewPath = (id: string) => `/resena/${encodeURIComponent(id)}`

/** Largo máximo de un comentario (backend: MaxCommentLen, 1 a 1000 caracteres). */
export const COMMENT_MAX_LENGTH = 1000

/** Prefijo de una respuesta a otra respuesta (hilos de 2 niveles, decisión del propietario 2026-12-01). */
export const mentionFor = (username: string) => `@${username} `

/** Separa la mención inicial ("@usuario ") del resto del texto, para enlazarla al perfil. */
export function splitMention(content: string): { mention: string | null; text: string } {
  const match = /^@([A-Za-z0-9_.]{3,50})\s/.exec(content)
  return match ? { mention: match[1], text: content.slice(match[0].length) } : { mention: null, text: content }
}

/** "Publicada hoy a las 9:31" / "Publicada el 3 de noviembre de 2026 a las 18:05" (Figma). */
export function publishedLabel(iso: string, now: Date = new Date()): string | null {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return null
  const time = date.toLocaleTimeString('es-MX', { hour: 'numeric', minute: '2-digit' })
  const sameDay = date.toDateString() === now.toDateString()
  const day = date.toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' })
  return sameDay ? `Publicada hoy a las ${time}` : `Publicada el ${day} a las ${time}`
}

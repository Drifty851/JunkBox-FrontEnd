/**
 * Contenido de Configuración · Ayuda (decisión del propietario, 2026-12-10): preguntas frecuentes,
 * enlaces legales y "Acerca de". No está en Figma. Las respuestas describen el comportamiento real
 * de la app y del backend; si cambia alguna regla (p. ej. los 30 días del usuario), actualizar aquí.
 */
export interface HelpQuestion {
  question: string
  answer: string
}

export const HELP_QUESTIONS: readonly HelpQuestion[] = [
  {
    question: '¿Cómo califico o reseño una canción, un álbum o un artista?',
    answer:
      'Abre su ficha y elige "Calificar / Reseñar", o usa "Crear Reseña" y búscalo. La calificación va de media en media estrella, de 0,5 a 5. Puedes publicar solo la calificación, solo la reseña o las dos, y editarlas o eliminarlas después.',
  },
  {
    question: '¿Cómo vinculo mi cuenta de Spotify?',
    answer:
      'En Configuración › Cuenta y música, elige "Vincular Cuenta de Spotify" e inicia sesión en Spotify. Mientras la app de Junkbox está en modo de desarrollo de Spotify, solo pueden vincularse las cuentas que el equipo autorizó; si Spotify no te deja continuar, escríbenos a junkboxdevteam@gmail.com con el correo de tu cuenta de Spotify.',
  },
  {
    question: '¿Por qué no suena una canción?',
    answer:
      'Para escuchar canciones completas necesitas vincular una cuenta de Spotify Premium. En la computadora suena en el navegador; en el teléfono o la tableta suena en la app de Spotify, así que tenla instalada y abierta con la misma cuenta.',
  },
  {
    question: '¿Cada cuánto puedo cambiar mi nombre de usuario?',
    answer: 'Una vez cada 30 días. Tu nombre visible y tu foto se pueden cambiar cuando quieras.',
  },
  {
    question: 'Olvidé mi contraseña, ¿qué hago?',
    answer:
      'En Iniciar sesión elige "¿Olvidaste tu contraseña?" y escribe tu correo. Te llegará un enlace válido por 30 minutos. Al cambiarla se cierran tus sesiones en todos los dispositivos.',
  },
  {
    question: '¿Cómo cambio mi correo?',
    answer:
      'En Configuración › Cuenta y música elige "Cambiar correo". Te enviaremos un enlace de confirmación al correo nuevo; el cambio se aplica al abrirlo.',
  },
]

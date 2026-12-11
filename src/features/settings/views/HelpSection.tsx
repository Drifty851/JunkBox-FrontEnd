import { Link } from 'react-router'
import spotifyLogo from '../../../assets/brand/spotify-logo.png'
import { PRIVACY_PATH, TERMS_PATH } from '../../legal/models/legalPaths'
import { HELP_QUESTIONS } from '../models/help'
import { SectionTitle } from './SettingsSections'

const LINK = 'rounded font-medium text-fg underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg'

/**
 * Configuración · Ayuda (no está en Figma: diseño propio con los tokens de Configuración, decisión
 * del propietario 2026-12-10). Preguntas frecuentes con <details> nativo (teclado y lector de
 * pantalla sin JavaScript), enlaces legales y "Acerca de Junkbox" con la atribución de Spotify.
 */
export function HelpSection() {
  return (
    <div className="flex w-full min-w-0 flex-col gap-6">
      <section aria-labelledby="help-faq-title" className="flex flex-col gap-2 md:gap-3">
        <SectionTitle id="help-faq-title">Preguntas frecuentes</SectionTitle>
        <div className="flex flex-col divide-y divide-line rounded-lg border border-line">
          {HELP_QUESTIONS.map(({ question, answer }) => (
            <details key={question} className="group">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 p-3 text-sm leading-[1.4] font-medium text-fg focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-fg md:p-4 [&::-webkit-details-marker]:hidden">
                {question}
                <span aria-hidden="true" className="shrink-0 text-fg-muted transition-transform group-open:rotate-45">
                  +
                </span>
              </summary>
              <p className="px-3 pb-3 text-sm leading-[1.4] text-fg-soft md:px-4 md:pb-4">{answer}</p>
            </details>
          ))}
        </div>
      </section>

      <section aria-labelledby="help-legal-title" className="flex flex-col gap-2 md:gap-3">
        <SectionTitle id="help-legal-title">Legal</SectionTitle>
        <ul className="flex flex-col gap-2 text-sm leading-[1.4]">
          <li>
            <Link to={TERMS_PATH} className={LINK}>
              Términos de Servicio
            </Link>
          </li>
          <li>
            <Link to={PRIVACY_PATH} className={LINK}>
              Política de Privacidad
            </Link>
          </li>
        </ul>
      </section>

      <section aria-labelledby="help-about-title" className="flex flex-col gap-2 md:gap-3">
        <SectionTitle id="help-about-title">Acerca de Junkbox</SectionTitle>
        <p className="text-sm leading-[1.4] text-fg-soft">
          Junkbox es una comunidad para calificar y reseñar música, descubrir canciones y seguir a quien escucha lo mismo que tú. Es un
          proyecto del equipo de Junkbox, en Guasave, Sinaloa, México.
        </p>
        <div className="flex items-center gap-2 text-xs leading-[1.4] text-fg-muted">
          <span>Datos y reproducción de música de</span>
          <img src={spotifyLogo} alt="Spotify" className="h-5 w-auto" />
        </div>
      </section>
    </div>
  )
}

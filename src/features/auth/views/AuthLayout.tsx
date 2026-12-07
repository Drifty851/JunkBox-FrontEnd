import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { JunkboxLogo } from '../../../shared/ui/JunkboxLogo'
import { ThemeToggle } from '../../../shared/ui/ThemeToggle'
import { cn } from '../../../shared/utils/cn'
import { PRIVACY_PATH, TERMS_PATH } from '../../legal/models/legalPaths'

interface AuthLayoutProps {
  title: string
  /** Líneas de AuthDescription (Figma las separa en dos párrafos). Una sola línea en las pantallas de recuperación. */
  description: string | [string, string]
  /** Separación vertical de Figma: Login 24 en móvil, Registro 16 en móvil; 32 en escritorio. */
  density: 'login' | 'register'
  /** Formulario (LoginForm / RegisterForm). */
  children: ReactNode
  /** Enlace para cambiar de pantalla (AuthFooter). Opcional en las pantallas de resultado. */
  footer?: ReactNode
  /** Botón de tema arriba a la derecha (solo Iniciar sesión y Registrarse; decisión del propietario, 2026-11-13). */
  showThemeToggle?: boolean
}

/**
 * AuthShell + AuthContent de Figma. Mobile First:
 *  - Móvil (390): contenido de 342 de ancho, padding 24 lateral y 16 inferior;
 *    40 superior en Login y 24 en Registro; título de 28.
 *  - Escritorio (md ≥ 768): contenido de 480, padding 64/80/40, separación 32, título de 32.
 * Los enlaces legales siguen al AuthFooter en móvil y bajan al pie de la página en escritorio.
 * La barra de estado y el HomeIndicator de los frames móviles simulan el teléfono y no se implementan.
 */
export function AuthLayout({ title, description, density, children, footer, showThemeToggle = false }: AuthLayoutProps) {
  const isLogin = density === 'login'
  const lines = typeof description === 'string' ? [description] : description

  return (
    <main
      className={cn(
        'relative flex min-h-dvh flex-col items-center bg-bg px-6 pb-4 md:px-20 md:pt-16 md:pb-10',
        isLogin ? 'pt-10' : 'pt-6',
      )}
    >
      {showThemeToggle && <ThemeToggle className="absolute top-2 right-2 md:top-6 md:right-8" />}
      <div
        className={cn(
          'flex w-full max-w-[342px] flex-col items-center md:max-w-[480px] md:gap-8',
          isLogin ? 'gap-6' : 'gap-4',
        )}
      >
        {/* El logo lleva a / (la landing sin sesión). Decisión del propietario, 2026-12-04; no está en Figma. */}
        <Link
          to="/"
          aria-label="Junkbox, ir a la página principal"
          className="rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg"
        >
          <JunkboxLogo />
        </Link>

        <header className="flex w-full flex-col gap-2 text-center">
          <h1 className="text-heading-sm font-bold text-fg md:text-heading">{title}</h1>
          <p className="text-sm leading-normal text-fg-muted">
            {lines.map((line) => (
              <span key={line} className="block">
                {line}
              </span>
            ))}
          </p>
        </header>

        {children}

        {footer && <p className="w-full text-center text-sm leading-normal text-fg-muted">{footer}</p>}
      </div>

      <LegalLinks className={cn(isLogin ? 'mt-6' : 'mt-4', 'md:mt-auto md:pt-8')} />
    </main>
  )
}

/**
 * LegalLinks (Caption/12/Regular/150pct, text/secondary). Enlazan a /terminos y /privacidad
 * en otra pestaña (no se pierde lo escrito en el formulario).
 */
function LegalLinks({ className }: { className?: string }) {
  const linkClass =
    'rounded hover:text-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg'
  return (
    <p className={cn('w-full text-center text-xs leading-normal whitespace-pre-wrap text-fg-muted', className)}>
      <a href={TERMS_PATH} target="_blank" rel="noopener noreferrer" className={linkClass}>
        Términos de Servicio
      </a>
      {'  ·  '}
      <a href={PRIVACY_PATH} target="_blank" rel="noopener noreferrer" className={linkClass}>
        Política de Privacidad
      </a>
    </p>
  )
}

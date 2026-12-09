import type { InputHTMLAttributes, ReactNode } from 'react'
import circleCheckIcon from '../../../assets/icons/circle-check.svg'
import circleMinusIcon from '../../../assets/icons/circle-minus-16.svg'
import radioCheckedIcon from '../../../assets/icons/radio-checked-16.svg'
import spotifyLogo from '../../../assets/brand/spotify-logo.png'
import { fieldDescriptionId } from '../../../shared/ui/fieldIds'
import { MaskIcon } from '../../../shared/ui/MaskIcon'
import { cn } from '../../../shared/utils/cn'
import type { useSpotifyLink } from '../../player/controllers/useSpotifyLink'
import { isKnownNonPremium } from '../../player/models/spotify'
import { useRecommendationFrequency } from '../controllers/useRecommendationFrequency'
import { FREQUENCY_OPTIONS } from '../models/settings'

/** Button pequeño de Figma (Variant=Button 14296:3403): alto 32, padding 12, borde, Body/14/Medium. */
export const SMALL_BUTTON =
  'flex h-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-line bg-surface-quickplay px-3 text-sm leading-[1.4] font-medium whitespace-nowrap text-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg aria-disabled:cursor-default aria-disabled:text-fg-placeholder'

/** Título de sección: Title/16/SemiBold en móvil y Title/20/SemiBold en escritorio. */
const SECTION_TITLE = 'text-base leading-[1.4] font-semibold text-fg md:text-xl'

export function SectionTitle({ id, children }: { id?: string; children: ReactNode }) {
  return (
    <h2 id={id} className={SECTION_TITLE}>
      {children}
    </h2>
  )
}

/** Nota "pendiente" bajo los controles que aún no tienen backend. */
export function PendingNote({ children }: { children: ReactNode }) {
  return <p className="text-xs leading-[1.4] text-fg-placeholder">{children}</p>
}

/** Secciones de Configuración. "Perfil público" y "Ayuda" siguen sin diseño ni contenido. */
export type SettingsSectionKey = 'cuenta' | 'privacidad'
const NAV_ITEMS: readonly { label: string; key: SettingsSectionKey | null }[] = [
  { label: 'Cuenta y música', key: 'cuenta' },
  { label: 'Perfil público', key: null },
  { label: 'Privacidad', key: 'privacidad' },
  { label: 'Ayuda', key: null },
]

/**
 * SettingsNavigation (Figma 14296:15752, solo escritorio). "Cuenta y música" tiene diseño de Figma;
 * "Privacidad" (2026-12-02) es diseño propio con "Eliminar cuenta". Las demás siguen deshabilitadas.
 */
export function SettingsNav({ active, onSelect, onLogout }: { active: SettingsSectionKey; onSelect: (key: SettingsSectionKey) => void; onLogout: () => void }) {
  return (
    <nav aria-label="Secciones de configuración" className="hidden w-48 shrink-0 flex-col gap-2 md:flex">
      {NAV_ITEMS.map(({ label, key }) =>
        key === null ? (
          <span key={label} aria-disabled="true" className="flex h-11 items-start rounded-lg p-3 text-sm leading-[1.4] text-fg-placeholder">
            {label}
          </span>
        ) : (
          <button
            key={label}
            type="button"
            aria-current={key === active ? 'page' : undefined}
            onClick={() => onSelect(key)}
            className={cn(
              'flex h-11 cursor-pointer items-start rounded-lg p-3 text-left text-sm leading-[1.4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg',
              key === active ? 'bg-surface-input-disabled font-semibold text-fg' : 'text-fg-muted hover:text-fg',
            )}
          >
            {label}
          </button>
        ),
      )}
      <button
        type="button"
        onClick={onLogout}
        className="flex h-11 cursor-pointer items-start rounded-lg p-3 text-left text-sm leading-[1.4] text-fg-muted hover:text-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg"
      >
        Cerrar sesión
      </button>
    </nav>
  )
}

/** Datos de la vinculación con Spotify (features/player · useSpotifyLink). */
export interface SpotifySectionProps {
  link: ReturnType<typeof useSpotifyLink>
}

/**
 * SpotifyButton · ConnectSpotify (Figma 14296:5579 / 14296:5598). Figma solo dibuja "Vincular";
 * "Desvincular" usa el mismo botón (propuesta, 2026-11-13).
 */
function SpotifyButton({ label, onClick, disabled }: { label: string; onClick: () => void; disabled: boolean }) {
  return (
    <button
      type="button"
      onClick={disabled ? undefined : onClick}
      aria-disabled={disabled || undefined}
      aria-describedby="spotify-note"
      className="flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-surface-input-disabled text-sm leading-[1.4] font-medium text-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg aria-disabled:cursor-default aria-disabled:text-fg-placeholder md:border md:border-line md:bg-surface"
    >
      <img src={spotifyLogo} alt="" width={20} height={20} className="size-5 shrink-0 object-cover" />
      {label}
    </button>
  )
}

/**
 * "Tu cuenta de música" (Figma · SpotifyConnection 14244:53507 escritorio / 14244:53394 móvil).
 * Vinculación con Spotify por PKCE (features/player). Figma solo tiene el estado "no vinculado";
 * "vinculado" muestra la cuenta y si es Premium (propuesta, 2026-11-13).
 */
export function SpotifySection({ link }: SpotifySectionProps) {
  const { status, configured, onLinkOrigin, linkOrigin, starting } = link
  const linked = status.status === 'linked'
  const statusText =
    status.status === 'linked'
      ? `Vinculado como ${status.profile.display_name ?? status.profile.id}`
      : status.status === 'checking'
        ? 'Comprobando…'
        : status.status === 'error'
          ? 'Spotify no responde'
          : 'Spotify no vinculado'
  const note = !configured
    ? 'Falta el Client ID de Spotify (VITE_SPOTIFY_CLIENT_ID en .env.local).'
    : !linked && !onLinkOrigin
      ? `Para vincular, abre Junkbox en ${linkOrigin} (la dirección registrada en Spotify).`
      : status.status === 'linked' && isKnownNonPremium(status.profile)
        ? 'Para reproducir canciones en Junkbox necesitas Spotify Premium.'
        : status.status === 'error'
          ? status.message
          : null
  const canLink = configured && onLinkOrigin && !starting

  return (
    <section aria-labelledby="spotify-title" className="flex w-full flex-col gap-2 md:gap-4 md:rounded-lg md:bg-surface-input-disabled md:p-6">
      {/* Móvil: título y estado en una fila. Escritorio: título, estado con icono y descripción. */}
      <div className="flex items-start justify-between gap-3 md:flex-col md:gap-4">
        <h2 id="spotify-title" className="text-sm leading-[1.4] font-semibold text-fg md:text-xl">
          <span className="md:hidden">Cuenta de música</span>
          <span className="hidden md:inline">Tu cuenta de música</span>
        </h2>
        <p aria-live="polite" className="flex items-center gap-2 text-right text-xs leading-[1.4] text-fg-placeholder md:text-left md:text-sm md:text-fg-soft">
          <span className="hidden md:inline-flex">
            <MaskIcon src={linked ? circleCheckIcon : circleMinusIcon} size={16} className="bg-fg-soft" />
          </span>
          {statusText}
        </p>
        <p className="hidden text-sm leading-[1.4] text-fg-soft md:block">
          Conecta Spotify para descubrir música a tu medida y reproducir tus canciones favoritas.
        </p>
      </div>
      {linked ? (
        <SpotifyButton label="Desvincular Spotify" onClick={link.unlink} disabled={false} />
      ) : (
        <SpotifyButton
          label={starting ? 'Abriendo Spotify…' : 'Vincular Cuenta de Spotify'}
          onClick={() => void link.link()}
          disabled={!canLink || status.status === 'checking'}
        />
      )}
      {note && (
        <p id="spotify-note" className="text-xs leading-[1.4] text-fg-muted">
          {note}
        </p>
      )}
      <p className="text-caption-2xs text-fg-placeholder md:hidden">OAuth seguro · Nunca guardamos tu contraseña</p>
      <p className="hidden text-[11px] leading-[1.4] text-fg-placeholder md:block">
        Conexión segura mediante OAuth. Nunca guardamos tu contraseña.
      </p>
    </section>
  )
}

/**
 * "Frecuencia de recomendaciones" (Figma · RecommendationFrequency, FrequencyOption 14296:4240 /
 * 14296:4283). La elección se guarda en el servidor con `useRecommendationFrequency` (PREF-01);
 * las opciones se bloquean mientras carga. Móvil: rejilla 2×2 de 32 px y texto 11;
 * escritorio: lista de 48 px y texto 14.
 */
export function FrequencySection() {
  const frequency = useRecommendationFrequency()
  // Solo se deshabilita al cargar: deshabilitar al guardar quitaría el foco del radio elegido.
  return (
    <fieldset
      disabled={frequency.loading}
      aria-busy={frequency.loading || frequency.saving || undefined}
      className="flex w-full min-w-0 flex-col gap-2 md:gap-3"
    >
      <legend className={cn(SECTION_TITLE, 'mb-2 md:mb-3')}>Frecuencia de recomendaciones</legend>
      <p className="hidden text-sm leading-[1.4] text-fg-soft md:block">
        Elige cuándo recibir nuevos descubrimientos. Tu ritmo, tus reglas.
      </p>
      <div className="grid grid-cols-2 gap-2 md:grid-cols-1 md:gap-3">
        {FREQUENCY_OPTIONS.map((option) => {
          const selected = option.value === frequency.value
          return (
            <label
              key={option.value}
              className={cn(
                'flex h-8 cursor-pointer items-center has-[:disabled]:cursor-default gap-2 rounded-lg border px-2 text-[11px] leading-[1.4] text-fg has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-fg md:h-12 md:px-3 md:text-sm',
                selected ? 'border-action font-medium' : 'border-line hover:border-fg-placeholder',
              )}
            >
              <input
                type="radio"
                name="frequency"
                value={option.value}
                checked={selected}
                onChange={() => frequency.choose(option.value)}
                className="sr-only"
              />
              {selected ? (
                <MaskIcon src={radioCheckedIcon} size={16} className="bg-fg" />
              ) : (
                <span aria-hidden="true" className="size-4 shrink-0 rounded-full border border-fg-placeholder" />
              )}
              {option.label}
            </label>
          )
        })}
      </div>
      <p role="status" className="min-h-4 text-[11px] leading-[1.4] text-fg-placeholder">
        {frequency.message ?? (frequency.saved && 'Preferencia guardada.')}
      </p>
    </fieldset>
  )
}

interface ProfileFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'className' | 'id'> {
  id: string
  label: string
  errorMessage?: string
}

/**
 * ProfileField (Figma 14296:4439 / 14296:4469): caja de 48 con la etiqueta dentro (Caption/10,
 * text/secondary-2) y el valor (Body/13, text/primary). Figma solo tiene el estado por defecto;
 * foco y error reutilizan los del TextInput (borde text/primary o brand/accent).
 */
export function ProfileField({ id, label, errorMessage, ...rest }: ProfileFieldProps) {
  const invalid = errorMessage !== undefined
  return (
    <div className="flex w-full flex-col gap-1">
      <label
        htmlFor={id}
        className={cn(
          'flex h-12 w-full flex-col justify-center gap-0.5 rounded-lg border px-3 py-1.5',
          invalid
            ? 'border-accent shadow-[inset_0_0_0_1px_var(--color-accent)]'
            : 'border-line focus-within:border-fg focus-within:shadow-[inset_0_0_0_1px_var(--color-fg)]',
        )}
      >
        <span className="text-caption-2xs text-fg-placeholder">{label}</span>
        <input
          id={id}
          aria-invalid={invalid || undefined}
          aria-describedby={invalid ? fieldDescriptionId(id) : undefined}
          className="w-full bg-transparent text-[13px] leading-[1.4] text-fg outline-none"
          {...rest}
        />
      </label>
      {invalid && (
        <p id={fieldDescriptionId(id)} role="alert" className="text-xs leading-[1.4] text-fg-muted">
          {errorMessage}
        </p>
      )}
    </div>
  )
}


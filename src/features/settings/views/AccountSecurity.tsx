import { useEffect, useRef, type KeyboardEvent, type ReactNode } from 'react'
import { PASSWORD_HELPER } from '../../auth/views/passwordHelper'
import type { useEmailChange } from '../controllers/useEmailChange'
import type { usePasswordChange } from '../controllers/usePasswordChange'
import type { PasswordResetState } from '../controllers/useSettingsController'
import { ProfileField, SMALL_BUTTON } from './SettingsSections'

const PANEL = 'flex flex-col gap-3 rounded-lg border border-line p-3'
const NOTE = 'text-xs leading-[1.4] text-fg-muted'
/** Errores y avisos en naranja (decisión del propietario, 2026-12-15). */
const ALERT = 'text-xs leading-[1.4] text-accent'
const TEXT_LINK =
  'cursor-pointer self-start rounded text-left text-xs leading-[1.4] text-fg-muted underline hover:text-fg focus-visible:outline-2 focus-visible:outline-fg aria-disabled:cursor-default aria-disabled:no-underline'

/** Devuelve el foco al botón que abrió el recuadro cuando este se cierra (Cancelar, Escape o éxito). */
function useReturnFocus(editing: boolean) {
  const ref = useRef<HTMLButtonElement>(null)
  const wasEditing = useRef(editing)
  useEffect(() => {
    if (wasEditing.current && !editing) ref.current?.focus()
    wasEditing.current = editing
  }, [editing])
  return ref
}

/**
 * Recuadro de edición dentro del formulario de Información pública: no puede ser un <form>
 * anidado, así que Enter guarda y Escape cancela desde aquí.
 */
function EditorPanel({ id, label, onSubmit, onCancel, children }: { id: string; label: string; onSubmit: () => void; onCancel: () => void; children: ReactNode }) {
  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (!(event.target instanceof HTMLInputElement)) return
    if (event.key === 'Enter') {
      event.preventDefault()
      onSubmit()
    } else if (event.key === 'Escape') {
      event.preventDefault()
      onCancel()
    }
  }
  return (
    <div id={id} role="group" aria-label={label} onKeyDown={onKeyDown} className={PANEL}>
      {children}
    </div>
  )
}

function PanelActions({ submitLabel, busyLabel, busy, onSubmit, onCancel }: { submitLabel: string; busyLabel: string; busy: boolean; onSubmit: () => void; onCancel: () => void }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <button type="button" onClick={onSubmit} aria-disabled={busy || undefined} className={SMALL_BUTTON}>
        {busy ? busyLabel : submitLabel}
      </button>
      <button type="button" onClick={onCancel} aria-disabled={busy || undefined} className={SMALL_BUTTON}>
        Cancelar
      </button>
    </div>
  )
}

interface PasswordChangeProps {
  change: ReturnType<typeof usePasswordChange>
  /** Enlace de recuperación por correo (POST /auth/password/forgot), con su bloqueo de 5 s. */
  reset: PasswordResetState
  resetCooldown: number
  onRequestReset: () => void
}

/**
 * "Contraseña" de Información pública (USER-02, diseño propio aprobado el 2026-12-07; Figma solo
 * tiene el botón): "Cambiar contraseña" abre un recuadro con la actual, la nueva y su repetición.
 * Debajo queda el enlace por correo para quien no recuerda la actual.
 */
export function PasswordChange({ change, reset, resetCooldown, onRequestReset }: PasswordChangeProps) {
  const toggleRef = useReturnFocus(change.editing)
  const resetLocked = reset.status === 'sending' || resetCooldown > 0
  const resetText =
    reset.status === 'sending'
      ? 'Enviando el enlace…'
      : reset.status === 'sent' || reset.status === 'error'
        ? reset.message
        : null

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-3">
        <span className="text-[13px] leading-[1.4] text-fg">Contraseña</span>
        <button
          ref={toggleRef}
          type="button"
          aria-expanded={change.editing}
          aria-controls="password-change-editor"
          onClick={change.editing ? change.cancel : change.open}
          className={SMALL_BUTTON}
        >
          Cambiar contraseña
        </button>
      </div>

      {change.editing && (
        <EditorPanel id="password-change-editor" label="Cambiar contraseña" onSubmit={change.submit} onCancel={change.cancel}>
          <ProfileField
            id="settings-current-password"
            name="currentPassword"
            type="password"
            label="Contraseña actual"
            autoComplete="current-password"
            autoFocus
            value={change.values.currentPassword}
            onChange={change.handleChange}
            errorMessage={change.errors.currentPassword}
          />
          <ProfileField
            id="settings-new-password"
            name="password"
            type="password"
            label="Nueva contraseña"
            autoComplete="new-password"
            value={change.values.password}
            onChange={change.handleChange}
            errorMessage={change.errors.password}
          />
          <ProfileField
            id="settings-confirm-password"
            name="confirmPassword"
            type="password"
            label="Repite la nueva contraseña"
            autoComplete="new-password"
            value={change.values.confirmPassword}
            onChange={change.handleChange}
            errorMessage={change.errors.confirmPassword}
          />
          <p className={NOTE}>{PASSWORD_HELPER} Se cerrarán tus sesiones en otros dispositivos.</p>
          <PanelActions submitLabel="Guardar contraseña" busyLabel="Guardando…" busy={change.saving} onSubmit={change.submit} onCancel={change.cancel} />
          {change.message && !change.done && (
            <p role="alert" className={ALERT}>
              {change.message}
            </p>
          )}
          <button type="button" onClick={onRequestReset} aria-disabled={resetLocked || undefined} className={TEXT_LINK}>
            {resetCooldown > 0 && reset.status !== 'sending'
              ? `¿Olvidaste tu contraseña? Espera ${resetCooldown} s para pedir otro enlace.`
              : '¿Olvidaste tu contraseña? Te enviamos un enlace a tu correo.'}
          </button>
          <p aria-live="polite" className={`empty:hidden ${NOTE}`}>
            {resetText}
          </p>
        </EditorPanel>
      )}

      <p role="status" className={`empty:hidden ${NOTE}`}>
        {change.done ? change.message : null}
      </p>
    </div>
  )
}

/**
 * "Cambiar correo" (USER-01, diseño propio aprobado el 2026-12-07): el correo nuevo y la
 * contraseña. El backend envía un enlace al correo nuevo y el cambio se aplica al abrirlo.
 */
export function EmailChange({ change }: { change: ReturnType<typeof useEmailChange> }) {
  const toggleRef = useReturnFocus(change.editing)
  return (
    <div className="flex flex-col gap-2">
      <button
        ref={toggleRef}
        type="button"
        aria-expanded={change.editing}
        aria-controls="email-change-editor"
        onClick={change.editing ? change.cancel : change.open}
        className={`${SMALL_BUTTON} self-end`}
      >
        Cambiar correo
      </button>

      {change.editing && (
        <EditorPanel id="email-change-editor" label="Cambiar correo" onSubmit={change.submit} onCancel={change.cancel}>
          <ProfileField
            id="settings-new-email"
            name="email"
            type="email"
            label="Correo nuevo"
            autoComplete="email"
            autoFocus
            value={change.values.email}
            onChange={change.handleChange}
            errorMessage={change.errors.email}
          />
          <ProfileField
            id="settings-email-password"
            name="password"
            type="password"
            label="Contraseña"
            autoComplete="current-password"
            value={change.values.password}
            onChange={change.handleChange}
            errorMessage={change.errors.password}
          />
          <p className={NOTE}>Te enviaremos un enlace al correo nuevo. El cambio se aplica al abrirlo y tendrás que iniciar sesión de nuevo.</p>
          <PanelActions submitLabel="Enviar enlace" busyLabel="Enviando…" busy={change.sending} onSubmit={change.submit} onCancel={change.cancel} />
          {change.message && change.editing && (
            <p role="alert" className={ALERT}>
              {change.message}
            </p>
          )}
        </EditorPanel>
      )}

      <p role="status" className={`empty:hidden ${NOTE}`}>
        {!change.editing ? change.message : null}
      </p>
    </div>
  )
}

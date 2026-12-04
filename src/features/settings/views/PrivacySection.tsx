import { useId } from 'react'
import { Link } from 'react-router'
import { ConfirmDialog } from '../../../shared/ui/ConfirmDialog'
import { FormAlert } from '../../../shared/ui/FormAlert'
import { PasswordInput } from '../../../shared/ui/PasswordInput'
import { PRIVACY_PATH, TERMS_PATH } from '../../legal/models/legalPaths'
import { DELETION_PENDING_MESSAGE, useDeleteAccount } from '../controllers/useDeleteAccount'
import { SectionTitle } from './SettingsSections'

const LINK = 'rounded font-medium text-fg underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg'

/**
 * Configuración · Privacidad (no está en Figma: diseño propio con los tokens y componentes de
 * Configuración, decisión del propietario 2026-12-02). Enlaces a los documentos legales y el bloque
 * "Eliminar cuenta" (borde y título en brand/accent), que pide la contraseña en ConfirmDialog.
 */
export function PrivacySection() {
  const deletion = useDeleteAccount()
  const passwordId = useId()
  const wrongPassword = deletion.open && deletion.message !== null

  return (
    <div className="flex w-full min-w-0 flex-col gap-6">
      <section aria-labelledby="privacy-title" className="flex flex-col gap-2 md:gap-3">
        <SectionTitle id="privacy-title">Privacidad</SectionTitle>
        <p className="text-sm leading-[1.4] text-fg-soft">
          Consulta qué datos guardamos y cómo los usamos en la{' '}
          <Link to={PRIVACY_PATH} className={LINK}>
            Política de Privacidad
          </Link>{' '}
          y las reglas de la comunidad en los{' '}
          <Link to={TERMS_PATH} className={LINK}>
            Términos de Servicio
          </Link>
          .
        </p>
      </section>

      <section aria-labelledby="delete-account-title" className="flex flex-col items-start gap-3 rounded-lg border border-accent p-4 md:p-6">
        <h2 id="delete-account-title" className="text-base leading-[1.4] font-semibold text-accent md:text-xl">
          Eliminar cuenta
        </h2>
        <p className="text-sm leading-[1.4] text-fg-soft">
          Se borrarán tu perfil, tus reseñas, calificaciones, comentarios, Me gusta y seguidores. Esta acción no se puede deshacer.
        </p>
        <button
          type="button"
          onClick={deletion.start}
          className="flex h-11 cursor-pointer items-center justify-center rounded-lg border border-accent px-4 text-sm leading-[1.4] font-semibold text-accent hover:bg-accent/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg"
        >
          Eliminar cuenta
        </button>
        {!deletion.open && deletion.message === DELETION_PENDING_MESSAGE && (
          <p role="status" className="text-xs leading-[1.4] text-fg-placeholder">
            {deletion.message}
          </p>
        )}
        {!deletion.open && deletion.message && deletion.message !== DELETION_PENDING_MESSAGE && <FormAlert message={deletion.message} />}
      </section>

      <ConfirmDialog
        open={deletion.open}
        title="¿Eliminar tu cuenta?"
        description="Escribe tu contraseña para confirmar. Se borrará todo lo que publicaste y no podrás recuperarlo."
        confirmLabel={deletion.sending ? 'Eliminando…' : 'Eliminar cuenta'}
        confirmDisabled={deletion.password === '' || deletion.sending}
        onConfirm={deletion.confirm}
        onCancel={deletion.cancel}
      >
        <div className="flex flex-col gap-1">
          <label htmlFor={passwordId} className="text-[13px] leading-[1.4] font-medium text-fg">
            Contraseña
          </label>
          <PasswordInput
            id={passwordId}
            autoComplete="current-password"
            value={deletion.password}
            invalid={wrongPassword}
            onChange={(event) => deletion.setPassword(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') deletion.confirm()
            }}
          />
          {wrongPassword && deletion.message && <FormAlert message={deletion.message} />}
        </div>
      </ConfirmDialog>
    </div>
  )
}

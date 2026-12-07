import { useNavigate } from 'react-router'
import { PrimaryButton } from '../../../shared/ui/PrimaryButton'
import { useAuth } from '../controllers/authContext'
import { useConfirmEmailController } from '../controllers/useConfirmEmailController'
import { AuthLayout } from './AuthLayout'

/**
 * Confirmar el cambio de correo (/confirmar-correo#token=…, enlace del correo que pide
 * "Cambiar correo" en Configuración, USER-01). NO SALE DE FIGMA: mismo boceto que Verificar correo
 * (decisión del propietario, 2026-12-07). Funciona con y sin sesión; al confirmar la cierra.
 * Endpoint: POST /api/v1/users/me/email/confirm { token }.
 */
export function ConfirmEmailPage() {
  const { state, retry } = useConfirmEmailController()
  const { status } = useAuth()
  const navigate = useNavigate()
  const goToApp = () => navigate(status === 'authenticated' ? '/' : '/login')

  if (state.status === 'confirming') {
    return (
      <AuthLayout title="Confirmando tu correo" description="Un momento, por favor." density="login">
        <PrimaryButton type="button" label="" loadingLabel="Confirmando…" loading />
      </AuthLayout>
    )
  }

  if (state.status === 'confirmed') {
    return (
      <AuthLayout title="Correo actualizado" description={state.message} density="login">
        <PrimaryButton type="button" label="Iniciar sesión" loadingLabel="" onClick={() => navigate('/login')} />
      </AuthLayout>
    )
  }

  if (state.status === 'error') {
    return (
      <AuthLayout title="No pudimos confirmar tu correo" description={state.message} density="login">
        <PrimaryButton type="button" label="Reintentar" loadingLabel="" onClick={retry} />
      </AuthLayout>
    )
  }

  return (
    <AuthLayout
      title="No pudimos confirmar tu correo"
      description={state.status === 'taken' ? 'Ese correo ya está registrado en otra cuenta.' : 'El enlace no es válido o ha caducado.'}
      density="login"
    >
      <PrimaryButton type="button" label="Ir a Junkbox" loadingLabel="" onClick={goToApp} />
    </AuthLayout>
  )
}

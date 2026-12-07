import { useState, type ChangeEvent } from 'react'
import { ApiError } from '../../../shared/api/httpClient'
import { useAuth } from '../../auth/controllers/authContext'
import { toUserMessage } from '../../auth/services/errorMessages'
import { validateAvatarUrl } from '../models/settings'
import { profileService } from '../services/profileService'

/** Carga de la vista previa del enlace pegado (`url` es el enlace al que corresponde). */
type PreviewState = { url: string; status: 'ok' | 'error' } | null

type SaveState = { status: 'idle' | 'saving' } | { status: 'done'; message: string } | { status: 'error'; message: string }

/** Prefijo del robot por defecto que guarda el backend (defaultAvatarBase, USER-03). */
const DEFAULT_AVATAR_PREFIX = 'https://api.dicebear.com/7.x/bottts/svg?seed='

/**
 * "Cambiar foto" con un enlace (decisión del propietario, 2026-12-07): el backend todavía no
 * permite subir archivos (solicitud USER-06), solo guardar una URL con PATCH /users/me.
 * El enlace se valida como el backend y, además, se exige que la imagen cargue en la vista previa
 * (el backend no lo comprueba). "Quitar foto" envía `avatar_url: null` y vuelve al robot.
 */
export function useProfilePhoto() {
  const { user, logout, updateUser } = useAuth()
  const [editing, setEditing] = useState(false)
  const [url, setUrl] = useState('')
  const [attempted, setAttempted] = useState(false)
  const [preview, setPreview] = useState<PreviewState>(null)
  const [save, setSave] = useState<SaveState>({ status: 'idle' })

  const trimmed = url.trim()
  const formatError = validateAvatarUrl(url)
  const previewStatus = formatError === undefined && preview?.url === trimmed ? preview.status : 'loading'
  const error =
    attempted && formatError
      ? formatError
      : formatError === undefined && previewStatus === 'error'
        ? 'No pudimos cargar esa imagen. Revisa que el enlace lleve directo a la imagen.'
        : undefined
  const saving = save.status === 'saving'
  const hasCustomPhoto = user !== null && !user.avatar_url.startsWith(DEFAULT_AVATAR_PREFIX)

  async function persist(next: string | null, doneMessage: string) {
    setSave({ status: 'saving' })
    try {
      updateUser(await profileService.setAvatarUrl(next))
      setEditing(false)
      setSave({ status: 'done', message: doneMessage })
    } catch (failure) {
      if (failure instanceof ApiError && failure.status === 401) {
        void logout()
        return
      }
      setSave({ status: 'error', message: toUserMessage(failure) })
    }
  }

  return {
    /** URL que se muestra ahora en la foto del perfil. */
    currentUrl: user?.avatar_url ?? null,
    hasCustomPhoto,
    editing,
    url,
    /** Enlace con formato válido que la vista previa debe intentar cargar. */
    previewUrl: formatError === undefined ? trimmed : null,
    previewStatus,
    error,
    saving,
    /** "Usar esta foto" solo se habilita cuando la vista previa cargó. */
    canSubmit: !saving && formatError === undefined && previewStatus === 'ok',
    message: save.status === 'done' || save.status === 'error' ? save.message : null,
    open: () => {
      setEditing(true)
      setUrl('')
      setAttempted(false)
      setPreview(null)
      setSave({ status: 'idle' })
    },
    cancel: () => {
      setEditing(false)
      setSave({ status: 'idle' })
    },
    handleChange: (event: ChangeEvent<HTMLInputElement>) => {
      setUrl(event.target.value)
      if (save.status === 'error') setSave({ status: 'idle' })
    },
    onPreviewLoad: (loaded: string) => setPreview({ url: loaded, status: 'ok' }),
    onPreviewError: (failed: string) => setPreview({ url: failed, status: 'error' }),
    /** "Usar esta foto". No es un <form>: está dentro del formulario de Información pública. */
    submit: () => {
      setAttempted(true)
      if (saving || formatError || previewStatus !== 'ok') return
      void persist(trimmed, 'Foto actualizada.')
    },
    remove: () => {
      if (saving) return
      void persist(null, 'Volviste a la foto por defecto.')
    },
  }
}

import { useState, type ChangeEvent } from 'react'
import { ApiError } from '../../../shared/api/httpClient'
import { useAuth } from '../../auth/controllers/authContext'
import { toUserMessage } from '../../auth/services/errorMessages'
import { validateAvatarFile, type AvatarCrop } from '../models/avatarCrop'
import { validateAvatarUrl } from '../models/settings'
import { AvatarImageError } from '../services/avatarResize'
import { profileService } from '../services/profileService'

/** Carga de la vista previa del enlace pegado (`url` es el enlace al que corresponde). */
type PreviewState = { url: string; status: 'ok' | 'error' } | null

type SaveState = { status: 'idle' | 'saving' } | { status: 'done'; message: string } | { status: 'error'; message: string }

/** Prefijo del robot por defecto que guarda el backend (defaultAvatarBase, USER-03). */
const DEFAULT_AVATAR_PREFIX = 'https://api.dicebear.com/7.x/bottts/svg?seed='

/**
 * "Cambiar foto". Dos caminos:
 *  - Desde el dispositivo (USER-06, 2026-12-12): se elige una imagen, se encuadra en el editor de
 *    recorte y se sube con POST /users/me/avatar.
 *  - Con un enlace (decisión del propietario, 2026-12-07): PATCH /users/me con `avatar_url`. El
 *    enlace se valida como el backend y, además, se exige que la imagen cargue en la vista previa.
 * "Quitar foto" envía `avatar_url: null` y vuelve al robot (el backend borra la foto subida).
 */
export function useProfilePhoto() {
  const { user, logout, updateUser } = useAuth()
  const [editing, setEditing] = useState(false)
  const [url, setUrl] = useState('')
  const [attempted, setAttempted] = useState(false)
  const [preview, setPreview] = useState<PreviewState>(null)
  const [save, setSave] = useState<SaveState>({ status: 'idle' })
  /** Imagen elegida del dispositivo que se está encuadrando. */
  const [file, setFile] = useState<File | null>(null)
  const [fileError, setFileError] = useState<string | null>(null)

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

  async function persist(saveProfile: () => ReturnType<typeof profileService.setAvatarUrl>, doneMessage: string) {
    setSave({ status: 'saving' })
    try {
      updateUser(await saveProfile())
      setEditing(false)
      setFile(null)
      setSave({ status: 'done', message: doneMessage })
    } catch (failure) {
      if (failure instanceof ApiError && failure.status === 401) {
        void logout()
        return
      }
      setSave({ status: 'error', message: failure instanceof AvatarImageError ? failure.message : toUserMessage(failure) })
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
    /** Imagen del dispositivo en el editor de recorte, o null si no se eligió ninguna. */
    file,
    /** Error del archivo elegido (formato o tamaño), antes de subirlo. */
    fileError,
    chooseFile: (chosen: File | null) => {
      if (!chosen || saving) return
      const invalid = validateAvatarFile(chosen)
      setFileError(invalid ?? null)
      setFile(invalid ? null : chosen)
      setSave({ status: 'idle' })
    },
    /** Vuelve del editor de recorte a las opciones (elegir otra imagen o pegar un enlace). */
    clearFile: () => {
      if (saving) return
      setFile(null)
      setSave({ status: 'idle' })
    },
    /** Sube la imagen elegida con su recorte (null = cuadrado central del servidor). */
    upload: (crop: AvatarCrop | null) => {
      if (!file || saving) return
      void persist(() => profileService.uploadAvatar(file, crop), 'Foto actualizada.')
    },
    open: () => {
      setEditing(true)
      setFile(null)
      setFileError(null)
      setUrl('')
      setAttempted(false)
      setPreview(null)
      setSave({ status: 'idle' })
    },
    cancel: () => {
      if (saving) return
      setEditing(false)
      setFile(null)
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
      void persist(() => profileService.setAvatarUrl(trimmed), 'Foto actualizada.')
    },
    remove: () => {
      if (saving) return
      void persist(() => profileService.setAvatarUrl(null), 'Volviste a la foto por defecto.')
    },
  }
}

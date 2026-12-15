import { useEffect, useRef } from 'react'
import { Avatar } from '../../../shared/ui/Avatar'
import { cn } from '../../../shared/utils/cn'
import type { useProfilePhoto } from '../controllers/useProfilePhoto'
import { AVATAR_ACCEPT } from '../models/avatarCrop'
import { AvatarCropper } from './AvatarCropper'
import { ProfileField, SMALL_BUTTON } from './SettingsSections'

interface ProfilePhotoProps {
  photo: ReturnType<typeof useProfilePhoto>
  /** Robot del username, por si la foto guardada no carga. */
  fallbackSrc: string | null
}

/**
 * Foto de "Información pública" (Figma · Edit profile photo, solo escritorio; en móvil también por
 * decisión del propietario, 2026-12-07). Figma solo dibuja "Cambiar foto": elegir la imagen del
 * dispositivo con su editor de recorte (USER-06, 2026-12-12), el campo del enlace, la vista previa
 * y "Quitar foto" son diseño propio aprobado.
 */
export function ProfilePhoto({ photo, fallbackSrc }: ProfilePhotoProps) {
  const toggleRef = useRef<HTMLButtonElement>(null)
  const fileRef = useRef<HTMLInputElement>(null)
  const wasEditing = useRef(photo.editing)

  // Al cerrar el editor (Cancelar, Escape o foto guardada) el foco vuelve a "Cambiar foto".
  useEffect(() => {
    if (wasEditing.current && !photo.editing) toggleRef.current?.focus()
    wasEditing.current = photo.editing
  }, [photo.editing])

  const previewUrl = photo.previewUrl
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-4">
        <Avatar src={photo.currentUrl} fallbackSrc={fallbackSrc} alt="" className="size-12 md:size-16" />
        <button
          ref={toggleRef}
          type="button"
          aria-expanded={photo.editing}
          aria-controls="profile-photo-editor"
          onClick={photo.editing ? photo.cancel : photo.open}
          className={SMALL_BUTTON}
        >
          Cambiar foto
        </button>
      </div>

      {photo.editing && (
        <div id="profile-photo-editor" role="group" aria-label="Cambiar foto" className="flex flex-col gap-3 rounded-lg border border-line p-3">
          {photo.file ? (
            <AvatarCropper
              key={`${photo.file.name}-${photo.file.size}-${photo.file.lastModified}`}
              file={photo.file}
              saving={photo.saving}
              onUpload={photo.upload}
              onBack={photo.clearFile}
            />
          ) : (
            <>
            <input
              ref={fileRef}
              type="file"
              accept={AVATAR_ACCEPT}
              className="sr-only"
              tabIndex={-1}
              aria-hidden="true"
              onChange={(event) => {
                photo.chooseFile(event.target.files?.[0] ?? null)
                // Permite volver a elegir el mismo archivo después de "Elegir otra".
                event.target.value = ''
              }}
            />
            <div className="flex flex-col gap-2">
              <button type="button" onClick={() => fileRef.current?.click()} className={SMALL_BUTTON + ' self-start'}>
                Elegir imagen del dispositivo
              </button>
              <p className="text-xs leading-[1.4] text-fg-muted">JPEG, PNG o WebP. Las fotos grandes se reducen antes de subirlas.</p>
              {photo.fileError && (
                <p role="alert" className="text-xs leading-[1.4] text-accent">
                  {photo.fileError}
                </p>
              )}
            </div>
            <p className="text-xs leading-[1.4] font-medium text-fg">O pega el enlace de una imagen</p>
            <ProfileField
              id="settings-avatar-url"
              label="Enlace de la imagen"
              type="url"
              inputMode="url"
              autoComplete="off"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              placeholder="https://"
              value={photo.url}
              onChange={photo.handleChange}
              onKeyDown={(event) => {
                // Enter no debe enviar el formulario de Información pública.
                if (event.key === 'Enter') {
                  event.preventDefault()
                  photo.submit()
                } else if (event.key === 'Escape') {
                  event.preventDefault()
                  photo.cancel()
                }
              }}
              errorMessage={photo.error}
            />
            <p className="text-xs leading-[1.4] text-fg-muted">Pega el enlace de una imagen que ya esté en internet.</p>

            {previewUrl !== null && (
              <div className="flex items-center gap-3">
                <span className="block size-12 shrink-0 overflow-hidden rounded-full bg-surface-input-disabled">
                  <img
                    key={previewUrl}
                    src={previewUrl}
                    alt=""
                    referrerPolicy="no-referrer"
                    onLoad={() => photo.onPreviewLoad(previewUrl)}
                    onError={() => photo.onPreviewError(previewUrl)}
                    className={cn('size-full object-cover', photo.previewStatus !== 'ok' && 'invisible')}
                  />
                </span>
                <span className="text-xs leading-[1.4] text-fg-muted">
                  {photo.previewStatus === 'ok' ? 'Vista previa' : photo.previewStatus === 'loading' ? 'Cargando vista previa…' : 'Sin vista previa'}
                </span>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2">
              <button type="button" onClick={photo.submit} aria-disabled={!photo.canSubmit || undefined} className={SMALL_BUTTON}>
                {photo.saving ? 'Guardando…' : 'Usar esta foto'}
              </button>
              <button type="button" onClick={photo.cancel} className={SMALL_BUTTON}>
                Cancelar
              </button>
            </div>
            </>
          )}
          {!photo.file && photo.hasCustomPhoto && (
            <button
              type="button"
              onClick={photo.remove}
              aria-disabled={photo.saving || undefined}
              className="cursor-pointer self-start rounded text-xs leading-[1.4] text-fg-muted underline hover:text-fg focus-visible:outline-2 focus-visible:outline-fg aria-disabled:cursor-default"
            >
              Quitar foto (volver al robot)
            </button>
          )}
        </div>
      )}

      <p role="status" className="empty:hidden text-xs leading-[1.4] text-fg-muted">
        {photo.message}
      </p>
    </div>
  )
}

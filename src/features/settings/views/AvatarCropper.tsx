import { useId } from 'react'
import { useAvatarCrop } from '../controllers/useAvatarCrop'
import { CROP_CIRCLE, CROP_MAX_ZOOM, CROP_VIEWPORT, displayScale, type AvatarCrop } from '../models/avatarCrop'
import { SMALL_BUTTON } from './SettingsSections'

interface AvatarCropperProps {
  file: File
  saving: boolean
  onUpload: (crop: AvatarCrop | null) => void
  /** Vuelve a las opciones para elegir otra imagen o pegar un enlace. */
  onBack: () => void
}

/**
 * Editor de recorte de la foto de perfil (USER-06; diseño propio aprobado por el propietario,
 * 2026-12-12, porque Figma solo dibuja "Cambiar foto"). Recuadro de 240 px con borde `line` y
 * radio 8 y un círculo centrado de 180 px; fuera del círculo la imagen se oscurece para mostrar
 * cómo quedará el avatar. Se usa con `key` por archivo.
 */
export function AvatarCropper({ file, saving, onUpload, onBack }: AvatarCropperProps) {
  const crop = useAvatarCrop(file)
  const hintId = useId()
  const { image, view } = crop

  if (crop.status === 'error') {
    return (
      <div className="flex flex-col gap-3">
        <p role="alert" className="text-xs leading-[1.4] text-fg-muted">
          No pudimos abrir esa imagen. Prueba con otra en JPEG, PNG o WebP.
        </p>
        <button type="button" onClick={onBack} className={SMALL_BUTTON + ' self-start'}>
          Elegir otra
        </button>
      </div>
    )
  }

  const scale = image && view ? displayScale(view, image) : 0
  return (
    <div className="flex flex-col gap-3">
      <div
        role="img"
        tabIndex={0}
        aria-label="Encuadre de la foto"
        aria-describedby={hintId}
        onPointerDown={crop.onPointerDown}
        onPointerMove={crop.onPointerMove}
        onPointerUp={crop.onPointerUp}
        onPointerCancel={crop.onPointerUp}
        onKeyDown={crop.onKeyDown}
        style={{ width: CROP_VIEWPORT, height: CROP_VIEWPORT }}
        className="relative cursor-grab touch-none self-center overflow-hidden rounded-lg border border-line bg-surface-input-disabled select-none active:cursor-grabbing focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg"
      >
        {image && view ? (
          <img
            src={image.url}
            alt=""
            draggable={false}
            className="pointer-events-none absolute max-w-none"
            style={{ left: view.offsetX, top: view.offsetY, width: image.width * scale, height: image.height * scale }}
          />
        ) : (
          <span className="absolute inset-0 flex items-center justify-center text-xs text-fg-muted">Cargando imagen…</span>
        )}
        {/* Máscara: oscurece lo que queda fuera del círculo del avatar. */}
        <span
          aria-hidden="true"
          style={{ width: CROP_CIRCLE, height: CROP_CIRCLE }}
          className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full shadow-[0_0_0_9999px_rgb(0_0_0/0.5)]"
        />
      </div>

      <label className="flex items-center gap-3 text-xs leading-[1.4] text-fg-muted">
        <span>Zoom</span>
        <input
          type="range"
          min={1}
          max={CROP_MAX_ZOOM}
          step={0.01}
          value={view?.zoom ?? 1}
          disabled={!view || saving}
          onChange={(event) => crop.setZoom(Number(event.target.value))}
          className="flex-1 cursor-pointer accent-action disabled:cursor-default"
        />
      </label>
      <p id={hintId} className="text-xs leading-[1.4] text-fg-muted">
        Arrastra la imagen para encuadrarla. Con el teclado: flechas para moverla y + o - para el zoom.
      </p>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => {
            if (view) onUpload(crop.crop())
          }}
          aria-disabled={!view || saving || undefined}
          className={SMALL_BUTTON}
        >
          {saving ? 'Subiendo…' : 'Usar esta foto'}
        </button>
        <button type="button" onClick={onBack} aria-disabled={saving || undefined} className={SMALL_BUTTON}>
          Elegir otra
        </button>
      </div>
    </div>
  )
}

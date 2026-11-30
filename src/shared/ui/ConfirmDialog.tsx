import { useEffect, useId, useRef } from 'react'
import { SecondaryButton } from './SecondaryButton'

interface ConfirmDialogProps {
  open: boolean
  title: string
  description: string
  /** Texto del botón que confirma (por ejemplo "Eliminar"). */
  confirmLabel: string
  onConfirm: () => void
  onCancel: () => void
}

/**
 * Diálogo de confirmación para acciones que no se pueden deshacer (eliminar). Figma no tiene un
 * diseño de diálogo (revisado 2026-11-30); usa los tokens y botones existentes: superficie
 * `surface` con borde `line` y radio 8, título Title/18 SemiBold, texto Body/14 en fg-soft,
 * "Cancelar" (SecondaryButton) y el botón de confirmar en color de acción, de 44 de alto.
 *
 * Usa `<dialog>` con showModal(): queda por encima de todo, bloquea el resto de la página y Escape
 * lo cierra. El foco empieza en "Cancelar" para que Enter no borre por accidente. Pulsar fuera
 * del recuadro también cancela.
 */
export function ConfirmDialog({ open, title, description, confirmLabel, onConfirm, onCancel }: ConfirmDialogProps) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const descriptionId = useId()

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      onCancel={(event) => {
        // Escape: lo cierra el padre al cambiar `open`, no el navegador.
        event.preventDefault()
        onCancel()
      }}
      onClose={() => {
        // El navegador puede cerrarlo por su cuenta (Escape sin interacción previa no dispara
        // `cancel`): se avisa al padre para que su estado no se quede como abierto.
        if (open) onCancel()
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onCancel()
      }}
      className="m-auto w-[calc(100%-32px)] max-w-sm rounded-lg border border-line bg-surface p-0 text-fg backdrop:bg-black/50"
    >
      <div className="flex flex-col gap-5 p-6">
        <div className="flex flex-col gap-2 leading-[1.4]">
          <h2 id={titleId} className="text-lg font-semibold">
            {title}
          </h2>
          <p id={descriptionId} className="text-sm text-fg-soft">
            {description}
          </p>
        </div>
        <div className="flex justify-end gap-3">
          {/* Primer elemento con foco: showModal() lo enfoca al abrir. */}
          <SecondaryButton label="Cancelar" onClick={onCancel} />
          <button
            type="button"
            onClick={onConfirm}
            className="flex h-11 shrink-0 cursor-pointer items-center justify-center rounded-lg bg-action px-4 text-sm leading-[1.4] font-semibold whitespace-nowrap text-on-action hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </dialog>
  )
}

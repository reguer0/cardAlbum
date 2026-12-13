import { useEffect, useRef, useState, type KeyboardEvent, type MouseEvent, type PointerEvent } from 'react'

export type ZoomedCard = { imageUrl: string; alt: string }

type CardZoomProps = { card: ZoomedCard; onClose: () => void }

/** Carta ampliada en un diálogo modal nativo: se cierra con Esc, con el botón o pulsando fuera. */
export function CardZoom({ card, onClose }: CardZoomProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [isShowingBack, setIsShowingBack] = useState(false)

  // showModal() es la única forma de abrir un <dialog> como modal (foco atrapado y fondo inerte).
  // Sin cleanup a propósito: close() dispara el evento `close` de forma asíncrona y, con el doble
  // montaje de StrictMode, cerraría el diálogo recién abierto. Al desmontarse, salir del DOM ya lo cierra.
  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog || dialog.open) return
    dialog.showModal()
  }, [])

  // Un clic en el propio <dialog> (y no en su contenido) es un clic en el fondo. Solo cierra si
  // el gesto también empezó en el fondo: pulsar en la carta y soltar fuera no debe cerrarlo.
  const startedOnBackdrop = useRef(false)
  const rememberPointerStart = (event: PointerEvent<HTMLDialogElement>) => {
    startedOnBackdrop.current = event.target === event.currentTarget
  }
  const handleBackdropClick = (event: MouseEvent<HTMLDialogElement>) => {
    if (event.target === event.currentTarget && startedOnBackdrop.current) dialogRef.current?.close()
  }

  // Las flechas no deben pasar hojas del álbum que queda detrás (el visor escucha en window).
  // Esc no se ve afectado: cerrar el diálogo es su acción por defecto, no un listener.
  const keepKeysInDialog = (event: KeyboardEvent<HTMLDialogElement>) => event.stopPropagation()

  return (
    // tabIndex -1: un clic en algo no enfocable deja el foco en el diálogo y no en <body>, así
    // keepKeysInDialog sigue frenando las flechas.
    <dialog
      ref={dialogRef}
      className="card-zoom"
      aria-label="Carta ampliada"
      tabIndex={-1}
      onClose={onClose}
      onPointerDown={rememberPointerStart}
      onClick={handleBackdropClick}
      onKeyDown={keepKeysInDialog}
    >
      <div className={`card-zoom__card${isShowingBack ? ' card-zoom__card--back' : ''}`}>
        <img className="card-zoom__face" src={card.imageUrl} alt={card.alt} aria-hidden={isShowingBack} />
        <div className="card-zoom__face card-zoom__reverse" role="img" aria-label="Reverso de la carta" aria-hidden={!isShowingBack}>
          <span className="card-zoom__emblem" aria-hidden="true">
            CA
          </span>
          <span className="card-zoom__brand" aria-hidden="true">
            Card Album
          </span>
        </div>
      </div>
      <div className="card-zoom__actions">
        <button type="button" onClick={() => setIsShowingBack((current) => !current)}>
          {isShowingBack ? 'Ver la cara' : 'Dar la vuelta'}
        </button>
        <button type="button" onClick={() => dialogRef.current?.close()}>
          Cerrar
        </button>
      </div>
    </dialog>
  )
}

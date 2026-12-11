import { useState } from 'react'
import { useMutation } from '../../../hooks/useMutation'
import { toUserMessage } from '../../../lib/errors'
import { resizeImage } from '../../../lib/resizeImage'
import { addCard } from '../../../services/albumService'
import type { AlbumCard } from '../../../types/album'

type AddCardTarget = { userId: string; albumId: string }
type PickedPhoto = { slot: number; file: File }

const UPLOAD_ERROR = 'No se ha podido añadir la carta. Inténtalo de nuevo.'

/**
 * Reduce la foto elegida y la guarda en el hueco; `onAdded` recarga el álbum.
 * Una subida cada vez, y el hueco sigue ocupado hasta que la carta llega con la recarga,
 * para que no se pueda volver a pulsar entre medias.
 */
export function useAddCard({ userId, albumId }: AddCardTarget, cards: readonly AlbumCard[], onAdded: () => void) {
  const [requestedSlot, setRequestedSlot] = useState<number | null>(null)
  const { mutate, error } = useMutation(async ({ slot, file }: PickedPhoto) =>
    addCard({ userId, albumId, slot, image: await resizeImage(file) }),
  )

  const hasArrived = requestedSlot !== null && cards.some((card) => card.slot === requestedSlot)
  const uploadingSlot = hasArrived ? null : requestedSlot

  const addPhoto = async (slot: number, file: File) => {
    if (uploadingSlot !== null) return
    setRequestedSlot(slot)
    const result = await mutate({ slot, file })
    if (result.ok) onAdded()
    else setRequestedSlot(null)
  }

  return { addPhoto, uploadingSlot, uploadError: error ? toUserMessage(error, UPLOAD_ERROR) : undefined }
}

import { useState } from 'react'
import { useMutation } from '../../../hooks/useMutation'
import { resizeImage } from '../../../lib/resizeImage'
import { addCard } from '../../../services/albumService'

type AddCardTarget = { userId: string; albumId: string }
type PickedPhoto = { slot: number; file: File }

/** Reduce la foto elegida y la guarda en el hueco. `onAdded` recarga el álbum. */
export function useAddCard({ userId, albumId }: AddCardTarget, onAdded: () => void) {
  const [uploadingSlot, setUploadingSlot] = useState<number | null>(null)
  const { mutate, error } = useMutation(async ({ slot, file }: PickedPhoto) =>
    addCard({ userId, albumId, slot, image: await resizeImage(file) }),
  )

  const addPhoto = async (slot: number, file: File) => {
    setUploadingSlot(slot)
    const result = await mutate({ slot, file })
    setUploadingSlot(null)
    if (result.ok) onAdded()
  }

  return { addPhoto, uploadingSlot, uploadError: error?.message }
}

import { useMutation } from '../../../hooks/useMutation'
import { useForm } from '../../../hooks/useForm'
import { createAlbum } from '../../../services/albumService'
import { validateAlbumName, type AlbumNameValues } from '../validation'

export function useCreateAlbumForm(onCreated: () => void) {
  const { mutate, error } = useMutation(createAlbum)

  const form = useForm<AlbumNameValues>({
    initialValues: { name: '' },
    validate: validateAlbumName,
    onSubmit: async ({ name }) => {
      const result = await mutate(name)
      if (!result.ok) return
      form.reset()
      onCreated()
    },
  })

  return { ...form, submitError: error?.message }
}

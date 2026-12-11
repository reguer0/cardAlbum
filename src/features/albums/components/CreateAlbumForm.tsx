import { useCreateAlbumForm } from '../hooks/useCreateAlbumForm'
import { MAX_ALBUM_NAME_LENGTH } from '../validation'

type CreateAlbumFormProps = { onCreated: () => void }

export function CreateAlbumForm({ onCreated }: CreateAlbumFormProps) {
  const { values, errors, isSubmitting, setField, handleSubmit, submitError } = useCreateAlbumForm(onCreated)

  return (
    <form className="create-album" onSubmit={handleSubmit} noValidate>
      <label htmlFor="album-name">Nombre del nuevo álbum</label>
      <input
        id="album-name"
        value={values.name}
        maxLength={MAX_ALBUM_NAME_LENGTH}
        onChange={(e) => setField('name', e.target.value)}
        aria-invalid={Boolean(errors.name)}
        aria-describedby={errors.name ? 'album-name-error' : undefined}
      />
      <button type="submit" disabled={isSubmitting}>
        Crear álbum
      </button>
      {errors.name && <p id="album-name-error">{errors.name}</p>}
      {submitError && <p role="alert">{submitError}</p>}
    </form>
  )
}

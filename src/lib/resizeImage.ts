import { UserFacingError } from './errors'
export const MAX_IMAGE_WIDTH = 600
export const JPEG_QUALITY = 0.85
/** Por encima de esto decodificar la foto puede agotar la memoria de la pestaña. */
export const MAX_INPUT_BYTES = 25 * 1024 * 1024

type Size = { width: number; height: number }

export class ImageResizeError extends UserFacingError {}

export const isImageFile = (file: Blob): boolean => file.type.startsWith('image/')

/** Reduce al ancho máximo manteniendo la proporción. Nunca amplía. */
export function computeTargetSize(width: number, height: number, maxWidth = MAX_IMAGE_WIDTH): Size {
  if (width <= maxWidth) return { width, height }
  return { width: maxWidth, height: Math.round((height * maxWidth) / width) }
}

async function decodeImage(file: Blob): Promise<ImageBitmap> {
  try {
    // `from-image` respeta la orientación EXIF de las fotos hechas con el móvil.
    return await createImageBitmap(file, { imageOrientation: 'from-image' })
  } catch (cause) {
    throw new ImageResizeError('No se ha podido leer la imagen. Prueba con una foto en JPEG o PNG.', { cause })
  }
}

function canvasToJpeg(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new ImageResizeError('No se ha podido convertir la imagen.'))),
      'image/jpeg',
      JPEG_QUALITY,
    )
  })
}

/** Devuelve la foto como JPEG de 600 px de ancho como máximo, lista para subir. */
export async function resizeImage(file: Blob): Promise<Blob> {
  if (!isImageFile(file)) throw new ImageResizeError('El fichero elegido no es una imagen.')
  if (file.size > MAX_INPUT_BYTES) throw new ImageResizeError('La foto es demasiado grande (máximo 25 MB).')

  const bitmap = await decodeImage(file)
  const size = computeTargetSize(bitmap.width, bitmap.height)
  const canvas = document.createElement('canvas')
  canvas.width = size.width
  canvas.height = size.height

  const context = canvas.getContext('2d')
  if (!context) {
    bitmap.close()
    throw new ImageResizeError('Este navegador no puede procesar imágenes.')
  }
  context.drawImage(bitmap, 0, 0, size.width, size.height)
  bitmap.close()
  return canvasToJpeg(canvas)
}

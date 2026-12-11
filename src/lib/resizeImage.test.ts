import { describe, expect, it } from 'vitest'
import { ImageResizeError, MAX_INPUT_BYTES, computeTargetSize, isImageFile, resizeImage } from './resizeImage'

describe('computeTargetSize', () => {
  it('reduce al ancho máximo manteniendo la proporción', () => {
    expect(computeTargetSize(3000, 4000)).toEqual({ width: 600, height: 800 })
  })

  it('no amplía una imagen más estrecha que el máximo', () => {
    expect(computeTargetSize(400, 560)).toEqual({ width: 400, height: 560 })
  })

  it('redondea el alto a píxeles enteros', () => {
    expect(computeTargetSize(1000, 333)).toEqual({ width: 600, height: 200 })
  })
})

describe('isImageFile', () => {
  it('acepta cualquier tipo image/*', () => {
    expect(isImageFile(new Blob([], { type: 'image/heic' }))).toBe(true)
  })

  it('rechaza lo que no es imagen', () => {
    expect(isImageFile(new Blob([], { type: 'application/pdf' }))).toBe(false)
  })
})

describe('resizeImage', () => {
  it('rechaza un fichero que no es imagen con un error claro', async () => {
    const pdf = new Blob(['%PDF'], { type: 'application/pdf' })

    await expect(resizeImage(pdf)).rejects.toThrow(ImageResizeError)
  })

  it('rechaza una foto de más de 25 MB antes de decodificarla', async () => {
    const huge = new Blob([new Uint8Array(MAX_INPUT_BYTES + 1)], { type: 'image/png' })

    await expect(resizeImage(huge)).rejects.toThrow('demasiado grande')
  })
})

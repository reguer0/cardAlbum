export type Album = {
  id: string
  name: string
  coverPath: string | null
  createdAt: string
}

export type AlbumCard = {
  id: string
  albumId: string
  slot: number
  imagePath: string
  createdAt: string
}

import type { Card, PokemonApiResponse, PokemonCardRaw } from '../types/types'

const API_URL = 'https://api.pokemontcg.io/v2/cards'

const mapRawCard = (raw: PokemonCardRaw): Card => ({
  id: raw.id,
  name: raw.name,
  types: raw.types,
  rarity: raw.rarity,
  imageUrl: raw.images.small || raw.images.large,
})

const buildHeaders = (): Headers => {
  const headers = new Headers()
  const apiKey = import.meta.env.VITE_POKEMON_TCG_API_KEY as string | undefined
  if (apiKey) headers.set('X-Api-Key', apiKey)
  return headers
}

const requestCards = async (params: URLSearchParams): Promise<Card[]> => {
  const response = await fetch(`${API_URL}?${params}`, { headers: buildHeaders() })

  if (!response.ok) {
    throw new Error(`Failed to fetch cards: ${response.status}`)
  }

  const payload = (await response.json()) as PokemonApiResponse
  return payload.data.map(mapRawCard)
}

export function fetchCards(name: string): Promise<Card[]> {
  const params = new URLSearchParams({ q: `name:${name}`, pageSize: '20' })
  return requestCards(params)
}

export function fetchAllCards(): Promise<Card[]> {
  const params = new URLSearchParams({ pageSize: '20' })
  return requestCards(params)
}
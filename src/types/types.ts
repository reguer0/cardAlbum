export interface Card {
  id: string;
  name: string;
  types?: string[];
  rarity?: string;
  imageUrl: string;
}

export interface PokemonCardRaw {
  id: string;
  name: string;
  types?: string[];
  rarity?: string;
  images: { small: string; large: string };
}

export interface PokemonApiResponse {
  data: PokemonCardRaw[];
}
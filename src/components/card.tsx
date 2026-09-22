import type { Card } from '../types/types';
export function CardComponent({ card }: { card: Card }) {
  return (
    <div className="card">
      <img src={card.imageUrl} alt={card.name} />
      <h2>{card.name}</h2>
      <p>Type: {card.types?.join(', ') ?? 'Unknown'}</p>
      <p>Rarity: {card.rarity ?? 'Unknown'}</p>
    </div>
  );
}
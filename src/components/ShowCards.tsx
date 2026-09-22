    
import type { Card } from "../types/types";
import { CardComponent } from "./card";
export function ShowCards({ cards }: { cards: Card[] }) {
    return (
        <div>
          <h1>Cards</h1>
          {cards.map((card) => (
            <CardComponent key={card.id} card={card} />
          ))}
        </div>
    );
}
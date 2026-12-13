    
import type { Card } from "../types/types";
import { CardComponent } from "./card";
import "./cards.css";
export function ShowCards({ cards }: { cards: Card[] }) {
    return (
        <div className="card-gallery">
          <h1 className="card-gallery__title">Cards</h1>
          {cards.map((card) => (
            <CardComponent key={card.id} card={card} />
          ))}
        </div>
    );
}
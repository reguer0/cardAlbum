import { useState } from 'react'
import './cards.css'

type CardSearcherProps = {
  onSearch: (term: string) => void;
};

export const CardSearcher = ({ onSearch }: CardSearcherProps) => {
    const [searchTerm, setSearchTerm] = useState('');

    const handleSearch = () => {
        onSearch(searchTerm);
    };

  return (
    <div className="card-searcher">
      <input 
        type="text" 
        placeholder="Search for a card..." 
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
      />
      <button onClick={handleSearch}>Search</button>

     
    </div>
  );
}
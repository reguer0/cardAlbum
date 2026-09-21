import { useState } from 'react'

type CardSearcherProps = {
  onSearch: (term: string) => void;
};

export const CardSearcher = ({ onSearch }: CardSearcherProps) => {
    const [searchTerm, setSearchTerm] = useState('');

    const handleSearch = () => {
        onSearch(searchTerm);
    };

  return (
    <div>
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
import { useState } from 'react'

export const CardSearcher = () => {
    const [searchTerm, setSearchTerm] = useState('');
    const [searchResults, setSearchResults] = useState('');

    const handleSearch = () => {
     setSearchResults(searchTerm); // For now, just set the search term as the result
    }
  return (
    <div>
      <input 
        type="text" 
        placeholder="Search for a card..." 
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
      />
      <button onClick={handleSearch}>Search</button>

      <ul>
        <li>{searchResults}</li>
      </ul>
    </div>
  );
}
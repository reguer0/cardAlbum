import { useState } from 'react'
import './App.css'
import { Header } from './components/Header'
import { CardSearcher } from './components/CardSearcher'
import { ShowCards } from './components/showCards'
function App() {
const [searchTerm, setSearchTerm] = useState('');

  const onSearch = (input: string) =>{
    setSearchTerm(input)
    console.log(searchTerm)
  } 

  return (
    <>
      <Header />
      <CardSearcher onSearch={onSearch} />
      <ShowCards cards={searchTerm} />
    </>
  )
}

export default App

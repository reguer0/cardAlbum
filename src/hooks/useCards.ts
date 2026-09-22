import { useEffect, useState } from 'react'
import { fetchAllCards, fetchCards } from '../services/cardService'
import type { Card } from '../types/types'

export function useCards() {
	const [cards, setCards] = useState<Card[]>([])
	const [loading, setLoading] = useState(true)
	const [error, setError] = useState<string | null>(null)

	useEffect(() => {
		fetchAllCards()
			.then(setCards)
			.catch((e) => setError(e instanceof Error ? e.message : 'Something went wrong'))
			.finally(() => setLoading(false))
	}, [])

	const searchCards = async (name: string) => {
		setLoading(true)
		setError(null)
		try {
			const result = name.trim() ? await fetchCards(name.trim()) : await fetchAllCards()
			setCards(result)
		} catch (e) {
			setError(e instanceof Error ? e.message : 'Something went wrong')
		} finally {
			setLoading(false)
		}
	}

	return { cards, loading, error, searchCards }
}
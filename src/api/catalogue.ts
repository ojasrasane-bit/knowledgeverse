import { useCallback, useEffect, useState } from 'react'

export type Book = { id: number; title: string; author: string; description: string; file?: string | null }
export type Shelf = { id: string; domain: string; category: string; books: Book[] }

export function useCatalogue() {
  const [catalogue, setCatalogue] = useState<Record<string, Shelf>>({})
  const [error, setError] = useState(false)
  const reload = useCallback(async () => {
    try {
      const res = await fetch('/api/shelves')
      if (!res.ok) throw new Error(res.statusText)
      const list: Shelf[] = await res.json()
      setCatalogue(Object.fromEntries(list.map(s => [s.id, s])))
      setError(false)
    } catch { setError(true) }
  }, [])
  useEffect(() => { reload() }, [reload])
  return { catalogue, error, reload }
}

import { useState } from 'react'
const KEY = 'favourites'
const load = (): number[] => { try { return JSON.parse(localStorage.getItem(KEY) ?? '[]') } catch { return [] } }

export function useFavourites() {
  const [ids, setIds] = useState(load)
  const toggle = (id: number) => {
    const next = ids.includes(id) ? ids.filter(x => x !== id) : [...ids, id]
    localStorage.setItem(KEY, JSON.stringify(next))
    setIds(next)
  }
  return { ids, toggle }
}

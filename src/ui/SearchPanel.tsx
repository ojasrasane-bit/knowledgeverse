import { useState } from 'react'
import Reader from './Reader'
import { useFavourites } from './favourites'
import type { Book, Shelf } from '../api/catalogue'

export type Target = { shelfId: string; bookId: number; title: string }

export function place(shelfId: string) {
  const [, side, row] = shelfId.split('-')
  return `Main Library, reading room, ${side === 'west' ? 'left' : 'right'} side, row ${row} from the far wall`
}

export default function SearchPanel({ catalogue, onFind, onClose }: {
  catalogue: Record<string, Shelf>; onFind: (t: Target) => void; onClose: () => void
}) {
  const [query, setQuery] = useState('')
  const [reading, setReading] = useState<Book | null>(null)
  const fav = useFavourites()
  const q = query.trim().toLowerCase()
  const results = Object.values(catalogue)
    .flatMap(shelf => shelf.books.map(book => ({ shelf, book })))
    .filter(({ shelf, book }) => q
      ? [book.title, book.author, shelf.category, shelf.domain].some(v => v.toLowerCase().includes(q))
      : fav.ids.includes(book.id))

  if (reading) return <Reader book={reading} onBack={() => setReading(null)} />
  const btn = 'rounded-sm border border-[#2a1c10] px-3 py-1 hover:bg-[#2a1c10]/10'
  return (
    <div role="dialog" aria-label="Search the library" className="fixed inset-0 flex justify-center bg-[#14211c]/70 p-4">
      <div className="flex max-h-full w-full max-w-2xl flex-col rounded-md bg-[#f3ead7] p-6 text-[#2a1c10]">
        <div className="flex gap-3">
          <input autoFocus value={query} onChange={e => setQuery(e.target.value)} placeholder="Title, author or subject"
            className="min-w-0 flex-1 rounded-sm border border-[#2a1c10] bg-white px-3 py-2" />
          <button className={btn} onClick={onClose}>Close</button>
        </div>
        <p className="mt-3 text-sm">{q ? `${results.length} found` : results.length ? 'Your favourites' : 'Type to search. Starred books appear here.'}</p>
        <ul className="mt-2 overflow-auto">
          {results.map(({ shelf, book }) => (
            <li key={book.id} className="border-t border-[#2a1c10]/20 py-3">
              <h2 className="text-xl">{book.title}</h2>
              <p>{book.author}, {shelf.category}</p>
              <p className="text-sm">{book.description}</p>
              <p className="text-sm opacity-70">{place(shelf.id)}</p>
              <div className="mt-2 flex flex-wrap gap-2">
                <button className={btn} onClick={() => onFind({ shelfId: shelf.id, bookId: book.id, title: book.title })}>Find in Library</button>
                {book.file && <button className={btn} onClick={() => setReading(book)}>Read now</button>}
                <button className={btn} aria-pressed={fav.ids.includes(book.id)} onClick={() => fav.toggle(book.id)}>
                  {fav.ids.includes(book.id) ? '★ Favourite' : '☆ Add favourite'}
                </button>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

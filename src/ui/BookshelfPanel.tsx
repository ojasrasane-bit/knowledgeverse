import { useState } from 'react'
import { useFavourites } from './favourites'
import Reader from './Reader'
import type { Shelf } from '../api/catalogue'

export default function BookshelfPanel({ shelf, initialId, onClose }: { shelf: Shelf; initialId?: number; onClose: () => void }) {
  const [book, setBook] = useState(shelf.books.find(x => x.id === initialId) ?? shelf.books[0])
  const fav = useFavourites()
  const [reading, setReading] = useState(false)
  if (!book) return (
    <div className="fixed inset-0 grid place-items-center bg-[#14211c]/80 text-[#f3ead7]">
      <button onClick={onClose}>This shelf is empty. Close (E)</button>
    </div>
  )
  if (reading) return <Reader book={book} onBack={() => setReading(false)} />
  return (
    <div role="dialog" aria-label={shelf.category} className="fixed inset-0 grid place-items-center bg-[#14211c]/60 p-4">
      <div className="max-h-full w-full max-w-2xl overflow-auto rounded-md bg-[#f3ead7] p-6 text-[#2a1c10]">
        <div className="flex items-start justify-between gap-4">
          <div><h2 className="text-3xl">{shelf.category}</h2><p>{shelf.domain}</p></div>
          <button onClick={onClose} className="rounded-sm border border-[#2a1c10] px-3 py-1 hover:bg-[#2a1c10]/10">Close (E)</button>
        </div>
        <div className="mt-6 grid gap-6 sm:grid-cols-2">
          <ul className="space-y-2">
            {shelf.books.map(x => (
              <li key={x.title}>
                <button onClick={() => setBook(x)} aria-pressed={x === book}
                  className={`w-full border-l-8 border-[#1f4d3a] px-3 py-2 text-left ${x === book ? 'bg-[#c99a4b]/40' : 'bg-white/50 hover:bg-white'}`}>
                  {x.title}
                </button>
              </li>
            ))}
          </ul>
          <div><h2 className="text-xl">{book.title}</h2><p className="font-semibold">{book.author}</p><p className="mt-3 leading-7">{book.description}</p>
            <button onClick={() => fav.toggle(book.id)} className="mt-3 block underline">{fav.ids.includes(book.id) ? '★ Favourite' : '☆ Add favourite'}</button>
            {book.file
              ? <button onClick={() => setReading(true)} className="mt-4 rounded-sm bg-[#1f4d3a] px-4 py-2 text-white">Read book</button>
              : <p className="mt-4 text-sm">No file added yet.</p>}
          </div>
        </div>
      </div>
    </div>
  )
}

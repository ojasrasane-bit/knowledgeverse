import { useEffect, useState } from 'react'
import type { Book } from '../api/catalogue'

function paginate(text: string) {
  const pages: string[] = []
  let page = ''
  for (const para of text.replace(/\r/g, '').split(/\n{2,}/)) {
    const clean = para.replace(/\n/g, ' ').trim()
    if (!clean) continue
    if (page && page.length + clean.length > 1800) { pages.push(page); page = '' }
    page += (page ? '\n\n' : '') + clean
  }
  return page ? [...pages, page] : pages
}

export default function Reader({ book, onBack }: { book: Book; onBack: () => void }) {
  const url = book.file?.startsWith('upload-') ? `/api/files/${book.file}` : `/books/${book.file}`
  const isPdf = !!book.file?.toLowerCase().endsWith('.pdf')
  const key = `bookmark:${book.file}`
  const [pages, setPages] = useState<string[] | null>(null)
  const [missing, setMissing] = useState(false)
  const [page, setPage] = useState(() => Number(localStorage.getItem(key)) || 0)
  const [size, setSize] = useState(18)

  useEffect(() => {
    // The dev server answers a missing file with the app's HTML page, so check the type.
    fetch(url).then(async r => {
      if (!r.ok || r.headers.get('content-type')?.includes('text/html')) return setMissing(true)
      setPages(isPdf ? [] : paginate(await r.text()))
    }).catch(() => setMissing(true))
  }, [url, isPdf])
  useEffect(() => localStorage.setItem(key, String(page)), [key, page])

  const current = Math.min(page, Math.max((pages?.length ?? 1) - 1, 0))
  const btn = 'rounded-sm border border-[#2a1c10] px-3 py-1 disabled:opacity-30'
  return (
    <div role="dialog" aria-label={book.title} className="fixed inset-0 z-10 flex flex-col bg-[#f3ead7] text-[#2a1c10]">
      <div className="flex items-center justify-between gap-4 p-4">
        <button className={btn} onClick={onBack}>Back to shelf</button>
        <h2 className="truncate text-xl">{book.title}</h2>
        <span className="flex gap-2">
          {!isPdf && <><button className={btn} onClick={() => setSize(s => Math.max(14, s - 2))}>A−</button>
          <button className={btn} onClick={() => setSize(s => Math.min(30, s + 2))}>A+</button></>}
        </span>
      </div>
      {missing ? <p className="p-8 text-center">File not found. Put {book.file} in public/books, or run sh get-books.sh.</p>
        : !pages ? <p className="p-8 text-center">Opening…</p>
        : isPdf ? <>
          <a href={url} target="_blank" className="px-4 pb-2 underline">Open the PDF in a new tab</a>
          <iframe title={book.title} src={url} className="flex-1" />
        </>
        : <>
          <div key={current} className="flex-1 overflow-auto px-6">
            <p className="mx-auto max-w-2xl whitespace-pre-wrap font-serif leading-8" style={{ fontSize: size }}>{pages[current]}</p>
          </div>
          <div className="flex items-center justify-center gap-4 p-4">
            <button className={btn} disabled={current === 0} onClick={() => setPage(current - 1)}>Previous</button>
            <span>Page {current + 1} of {pages.length}</span>
            <button className={btn} disabled={current >= pages.length - 1} onClick={() => setPage(current + 1)}>Next</button>
          </div>
        </>}
    </div>
  )
}

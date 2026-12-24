import { useState, type FormEvent } from 'react'
import { useCatalogue } from '../api/catalogue'

const page = 'mx-auto h-full max-w-lg overflow-auto p-6 text-[#f3ead7]'
const field = 'mt-3 block w-full rounded-sm bg-[#f3ead7] px-3 py-2 text-[#2a1c10]'
const btn = 'mt-3 mr-2 rounded-sm bg-[#c99a4b] px-4 py-2 text-[#14211c]'
const reason = async (r: Response) => (await r.json().catch(() => null))?.detail

export function AddBook() {
  const { catalogue, error } = useCatalogue()
  const [message, setMessage] = useState('')
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget
    setMessage('Uploading…')
    try {
      const r = await fetch('/api/submissions', { method: 'POST', body: new FormData(form) })
      if (!r.ok) { const d = await reason(r); return setMessage(typeof d === 'string' ? d : 'Upload failed') }
      form.reset()
      setMessage('Sent. It will appear once it has been reviewed.')
    } catch { setMessage('Upload failed. Try again.') }
  }
  return (
    <form onSubmit={submit} className={page}>
      <h1 className="text-4xl">Add a book</h1>
      {error && <p className="mt-3">The library is waking up. Reload in a minute.</p>}
      <select name="shelf_id" required className={field}>
        {Object.values(catalogue).map(s => <option key={s.id} value={s.id}>{s.domain}: {s.category}</option>)}
      </select>
      <input name="title" required maxLength={200} placeholder="Title" className={field} />
      <input name="author" required maxLength={200} placeholder="Author" className={field} />
      <textarea name="description" maxLength={1000} placeholder="Short description" className={field} />
      <input name="file" type="file" accept=".pdf,.txt" required className={field} />
      <label className="mt-3 block"><input type="checkbox" required /> I wrote this, or it is public domain or openly licensed so that I may share it.</label>
      <button className={btn}>Send for review</button>
      <p role="status" className="mt-3">{message}</p>
    </form>
  )
}

type Item = { id: number; shelf_id: string; title: string; author: string; kind: string }

export function Review() {
  const [key, setKey] = useState('')
  const [items, setItems] = useState<Item[]>([])
  const [message, setMessage] = useState('')
  const call = (path: string, method = 'GET') =>
    fetch(`/api/admin/submissions${path}`, { method, headers: { 'X-Admin-Key': key } })
  const load = async () => {
    const r = await call('')
    if (!r.ok) return setMessage((await reason(r)) ?? 'Could not load')
    const list = await r.json()
    setItems(list)
    setMessage(`${list.length} waiting`)
  }
  const act = async (path: string, method: string) => { await call(path, method); load() }
  const open = async (id: number) => {
    const r = await call(`/${id}/file`)
    if (!r.ok) return setMessage('Could not open the file')
    const a = document.createElement('a')
    a.href = URL.createObjectURL(await r.blob())
    a.download = `submission-${id}.${items.find(i => i.id === id)?.kind}`
    a.click()
  }
  return (
    <div className={page}>
      <h1 className="text-4xl">Review submissions</h1>
      <input type="password" value={key} onChange={e => setKey(e.target.value)} placeholder="Admin key" className={field} />
      <button className={btn} onClick={load}>Show queue</button>
      <p className="mt-3">{message}</p>
      {items.map(i => (
        <div key={i.id} className="mt-4 border-t border-white/20 pt-3">
          <p>{i.title}, {i.author} ({i.shelf_id}, {i.kind})</p>
          <button className={btn} onClick={() => open(i.id)}>Download</button>
          <button className={btn} onClick={() => act(`/${i.id}/approve`, 'POST')}>Approve</button>
          <button className={btn} onClick={() => act(`/${i.id}`, 'DELETE')}>Reject</button>
        </div>
      ))}
    </div>
  )
}

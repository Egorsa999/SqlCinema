import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Search } from 'lucide-react'
import api from '../api.js'
import ContentArt from './ContentArt.jsx'

export default function SearchBar() {
  const [q, setQ] = useState('')
  const [open, setOpen] = useState(false)
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(false)
  const wrap = useRef(null)

  useEffect(() => {
    if (!q.trim()) {
      setResults([])
      return
    }
    setLoading(true)
    const t = setTimeout(async () => {
      try {
        const { data } = await api.get('/content', { params: { q, limit: 8 } })
        setResults(data || [])
      } finally {
        setLoading(false)
      }
    }, 250)
    return () => clearTimeout(t)
  }, [q])

  useEffect(() => {
    const onClick = (e) => {
      if (wrap.current && !wrap.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('click', onClick)
    return () => document.removeEventListener('click', onClick)
  }, [])

  return (
    <div ref={wrap} className="relative">
      <div className="flex items-center gap-2 bg-ink-800/60 border border-ink-700 rounded-sm px-3 py-1.5 focus-within:border-red-500 transition">
        <Search className="w-4 h-4 text-cream/40" />
        <input
          value={q}
          onChange={(e) => { setQ(e.target.value); setOpen(true) }}
          onFocus={() => setOpen(true)}
          placeholder="Search titles..."
          className="bg-transparent outline-none text-sm w-44 placeholder:text-cream/40"
        />
      </div>
      {open && q && (
        <div className="absolute right-0 top-full mt-2 w-80 card p-2 max-h-96 overflow-auto animate-fadeIn z-50">
          {loading && <div className="px-3 py-4 text-sm text-cream/40">Searching...</div>}
          {!loading && results.length === 0 && <div className="px-3 py-4 text-sm text-cream/40">No results</div>}
          {results.map((r) => (
            <Link
              key={r.content_id}
              to={`/content/${r.content_id}`}
              onClick={() => { setOpen(false); setQ('') }}
              className="flex gap-3 p-2 hover:bg-ink-700 rounded-sm"
            >
              <div className="w-10 h-14 rounded flex-shrink-0 overflow-hidden">
                <ContentArt content={r} variant="thumb" />
              </div>
              <div className="min-w-0">
                <div className="text-sm font-medium truncate">{r.title}</div>
                <div className="text-xs text-cream/50">{r.release_year} · {r.content_type}</div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}

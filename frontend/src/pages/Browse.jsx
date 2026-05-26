import { useEffect, useState } from 'react'
import api from '../api.js'
import ContentCard from '../components/ContentCard.jsx'

export default function Browse() {
  const [genres, setGenres] = useState([])
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState({ q: '', genre_id: '', content_type: '' })

  useEffect(() => { api.get('/content/genres').then(({ data }) => setGenres(data)) }, [])

  useEffect(() => {
    setLoading(true)
    const params = { limit: 100 }
    if (filters.q) params.q = filters.q
    if (filters.genre_id) params.genre_id = filters.genre_id
    if (filters.content_type) params.content_type = filters.content_type
    const t = setTimeout(() => {
      api.get('/content', { params })
         .then(({ data }) => setItems(data || []))
         .finally(() => setLoading(false))
    }, 200)
    return () => clearTimeout(t)
  }, [filters])

  return (
    <div className="px-6 lg:px-12 pt-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <h1 className="font-display text-6xl tracking-marquee flex items-center gap-4">
            <span className="inline-block w-3 h-10 bg-red-500" />
            Browse
          </h1>
          <p className="text-cream/50 mt-2 uppercase tracking-marquee text-xs">The full catalogue</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <input
            placeholder="Search titles..."
            value={filters.q}
            onChange={(e) => setFilters({ ...filters, q: e.target.value })}
            className="input md:w-64"
          />
          <select
            value={filters.genre_id}
            onChange={(e) => setFilters({ ...filters, genre_id: e.target.value })}
            className="input md:w-44"
          >
            <option value="">All genres</option>
            {genres.map((g) => <option key={g.genre_id} value={g.genre_id}>{g.name}</option>)}
          </select>
          <select
            value={filters.content_type}
            onChange={(e) => setFilters({ ...filters, content_type: e.target.value })}
            className="input md:w-32"
          >
            <option value="">Type</option>
            <option value="movie">Movies</option>
            <option value="series">Series</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-6">
          {Array.from({ length: 12 }).map((_, i) => (
            <div key={i} className="skeleton h-64" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="text-center py-20 text-cream/40">No results.</div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-6 animate-fadeIn">
          {items.map((c) => <ContentCard key={c.content_id} content={c} />)}
        </div>
      )}
    </div>
  )
}

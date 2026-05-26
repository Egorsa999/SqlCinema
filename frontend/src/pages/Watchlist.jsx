import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Bookmark, Play, Trash2, Loader2 } from 'lucide-react'
import api from '../api.js'
import { useAuth } from '../store.js'
import ContentArt from '../components/ContentArt.jsx'

export default function Watchlist() {
  const profile = useAuth((s) => s.profile)
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [removing, setRemoving] = useState(null)
  const [error, setError] = useState('')

  const load = async () => {
    if (!profile) return
    setLoading(true)
    setError('')
    try {
      const { data } = await api.get(`/watchlist/${profile.profile_id}`)
      setItems(data || [])
    } catch {
      setError('Failed to load your list. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [profile])

  const remove = async (contentId) => {
    setRemoving(contentId)
    setError('')
    try {
      await api.delete(`/watchlist/${profile.profile_id}/${contentId}`)
      setItems((prev) => prev.filter((i) => i.content_id !== contentId))
    } catch {
      setError('Failed to remove item. Please try again.')
    } finally {
      setRemoving(null)
    }
  }

  return (
    <div className="px-6 lg:px-12 pt-10 pb-20 max-w-7xl mx-auto">
      <div className="mb-10">
        <h1 className="font-display text-6xl tracking-marquee flex items-center gap-4 mb-2">
          <span className="inline-block w-3 h-10 bg-red-500" />
          My List
        </h1>
        <p className="text-cream/50 uppercase tracking-marquee text-xs ml-7">
          {items.length} title{items.length !== 1 ? 's' : ''} saved
        </p>
      </div>

      {error && (
        <div className="mb-6 px-4 py-3 bg-red-500/10 border border-red-500/30 text-red-300 text-sm">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-32 gap-3 text-cream/40">
          <Loader2 className="w-6 h-6 animate-spin" />
          <span className="uppercase tracking-marquee text-sm">Loading…</span>
        </div>
      ) : items.length === 0 ? (
        <div className="text-center py-32">
          <Bookmark className="w-16 h-16 text-ink-700 mx-auto mb-6" strokeWidth={1} />
          <h2 className="font-display text-4xl tracking-marquee text-cream/40 mb-4">Nothing saved yet</h2>
          <p className="text-cream/40 mb-8 uppercase tracking-marquee text-sm">
            Browse the catalogue and hit "+ My List" on anything you want to watch
          </p>
          <Link to="/browse" className="btn-primary">Browse catalogue</Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-5">
          {items.map((item) => (
            <div key={item.content_id} className="group relative">
              <Link to={`/content/${item.content_id}`}>
                <div className="relative aspect-[2/3] rounded-sm overflow-hidden shadow-card transition-all duration-300 group-hover:scale-[1.03] group-hover:shadow-glow">
                  <ContentArt content={item} variant="poster" />

                  {/* hover overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-ink-950/90 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                  <div className="absolute bottom-3 left-3 opacity-0 group-hover:opacity-100 transition-opacity">
                    <div className="flex items-center gap-1.5 text-xs text-red-400 font-medium">
                      <Play className="w-3.5 h-3.5 fill-current" /> Watch
                    </div>
                  </div>
                </div>
              </Link>

              {/* remove button */}
              <button
                onClick={() => remove(item.content_id)}
                disabled={removing === item.content_id}
                className="absolute top-2 right-2 z-10 w-8 h-8 bg-ink-950/80 hover:bg-red-500 border border-ink-700 hover:border-red-500 flex items-center justify-center transition-colors opacity-0 group-hover:opacity-100"
                title="Remove from list"
              >
                {removing === item.content_id
                  ? <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  : <Trash2 className="w-3.5 h-3.5" />}
              </button>

              <div className="mt-2.5 px-0.5">
                <h3 className="font-display text-base tracking-wide truncate text-cream group-hover:text-red-400 transition-colors">
                  {item.title}
                </h3>
                <p className="text-[10px] text-cream/50 truncate uppercase tracking-marquee mt-0.5 flex items-center gap-1">
                  {item.content_type === 'series' ? 'Series' : 'Movie'}
                  {item.avg_rating && (
                    <span className="text-red-400 ml-1">★ {Number(item.avg_rating).toFixed(1)}</span>
                  )}
                </p>
                <p className="text-[10px] text-cream/30 uppercase tracking-marquee">
                  Added {new Date(item.added_at).toLocaleDateString()}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

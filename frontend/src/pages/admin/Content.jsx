import { useEffect, useState } from 'react'
import { Plus, Trash2, Edit2, X, Save, Layers, AlertCircle } from 'lucide-react'
import api, { apiError } from '../../api.js'

const AGE_RATINGS = ['G', 'PG', 'PG-13', 'R', 'NC-17', 'TV-Y', 'TV-G', 'TV-PG', 'TV-14', 'TV-MA']

const emptyForm = {
  title: '', description: '', release_year: new Date().getFullYear(),
  age_rating: 'PG-13', total_seasons: 1, content_type: 'movie',
  poster_url: '', backdrop_url: '', genre_ids: [],
}

export default function AdminContent() {
  const [data, setData] = useState({ items: [], total: 0 })
  const [q, setQ] = useState('')
  const [genres, setGenres] = useState([])
  const [editing, setEditing] = useState(null)
  const [editError, setEditError] = useState('')

  const load = async (query = q) => {
    const { data } = await api.get('/admin/content', { params: { q: query || undefined, limit: 100 } })
    setData(data)
  }
  useEffect(() => {
    load('')
    api.get('/content/genres').then(({ data }) => setGenres(data))
  }, [])
  useEffect(() => {
    const t = setTimeout(() => load(q), 300)
    return () => clearTimeout(t)
  }, [q])

  const save = async () => {
    try {
      if (editing.content_id) {
        await api.patch(`/admin/content/${editing.content_id}`, editing)
      } else {
        await api.post('/admin/content', editing)
      }
      setEditing(null)
      load()
    } catch (e) {
      setEditError(apiError(e, 'Save failed'))
    }
  }

  const remove = async (c) => {
    if (!confirm(`Delete "${c.title}"?`)) return
    try {
      await api.delete(`/admin/content/${c.content_id}`)
      load()
    } catch (e) {
      alert(apiError(e, 'Delete failed'))
    }
  }

  const addSeason = async (c) => {
    const n = prompt('Number of episodes for the new season:', '6')
    if (!n) return
    try {
      await api.post(`/admin/content/${c.content_id}/season`, null, { params: { episodes_amount: Number(n) } })
      load()
    } catch (e) {
      alert(apiError(e, 'Failed to add season'))
    }
  }

  const toggleGenre = (id) => {
    setEditing((cur) => {
      const set = new Set(cur.genre_ids || [])
      set.has(id) ? set.delete(id) : set.add(id)
      return { ...cur, genre_ids: [...set] }
    })
  }

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6 gap-4">
        <div>
          <h1 className="font-display text-5xl tracking-marquee flex items-center gap-3"><span className="inline-block w-2.5 h-8 bg-red-500" /> Content</h1>
          <p className="text-cream/50 text-sm">{data.total} titles</p>
        </div>
        <div className="flex gap-3">
          <input
            value={q} onChange={(e) => setQ(e.target.value)}
            placeholder="Search by title..." className="input w-64"
          />
          <button className="btn-primary" onClick={() => setEditing({ ...emptyForm })}>
            <Plus className="w-4 h-4" /> Add content
          </button>
        </div>
      </div>

      <div className="card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-ink-800/60 text-cream/50 text-xs uppercase tracking-wider">
            <tr>
              <th className="text-left px-4 py-3">ID</th>
              <th className="text-left px-4 py-3">Title</th>
              <th className="text-left px-4 py-3">Type</th>
              <th className="text-left px-4 py-3">Year</th>
              <th className="text-left px-4 py-3">Age</th>
              <th className="text-left px-4 py-3">Seasons</th>
              <th className="text-left px-4 py-3">Episodes</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {data.items.map((c) => (
              <tr key={c.content_id} className="border-t border-ink-700 hover:bg-ink-800/40">
                <td className="px-4 py-3 text-cream/60 tabular-nums">{c.content_id}</td>
                <td className="px-4 py-3 font-medium">{c.title}</td>
                <td className="px-4 py-3"><span className="badge">{c.content_type}</span></td>
                <td className="px-4 py-3 text-cream/60">{c.release_year}</td>
                <td className="px-4 py-3 text-cream/60">{c.age_rating}</td>
                <td className="px-4 py-3 text-cream/60">{c.seasons_count}</td>
                <td className="px-4 py-3 text-cream/60">{c.episodes_count}</td>
                <td className="px-4 py-3 text-right whitespace-nowrap">
                  {c.content_type === 'series' && (
                    <button onClick={() => addSeason(c)} className="p-1.5 hover:text-red-400" title="Add season">
                      <Layers className="w-4 h-4" />
                    </button>
                  )}
                  <button onClick={() => setEditing({ ...c, genre_ids: [] })} className="p-1.5 hover:text-red-400">
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button onClick={() => remove(c)} className="p-1.5 hover:text-red-400">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {editing && (
        <div className="fixed inset-0 bg-ink-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setEditing(null)}>
          <div className="card max-w-2xl w-full p-6 max-h-[90vh] overflow-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-2xl">
                {editing.content_id ? `Edit #${editing.content_id}` : 'New content'}
              </h2>
              <button onClick={() => { setEditing(null); setEditError('') }} className="p-1 hover:text-red-400"><X className="w-5 h-5" /></button>
            </div>
            {editError && (
              <div className="mb-3 flex items-center gap-2 px-3 py-2 bg-red-500/10 border border-red-500/30 text-red-300 text-sm">
                <AlertCircle className="w-4 h-4 flex-shrink-0" /> {editError}
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div className="col-span-2">
                <label className="text-xs uppercase tracking-wider text-cream/50">Title</label>
                <input className="input mt-1" value={editing.title || ''} onChange={(e) => setEditing({ ...editing, title: e.target.value })} />
              </div>
              <div className="col-span-2">
                <label className="text-xs uppercase tracking-wider text-cream/50">Description</label>
                <textarea className="input mt-1 min-h-[80px]" value={editing.description || ''} onChange={(e) => setEditing({ ...editing, description: e.target.value })} />
              </div>
              <div>
                <label className="text-xs uppercase tracking-wider text-cream/50">Type</label>
                <select className="input mt-1" value={editing.content_type} onChange={(e) => setEditing({ ...editing, content_type: e.target.value })}>
                  <option value="movie">Movie</option>
                  <option value="series">Series</option>
                </select>
              </div>
              <div>
                <label className="text-xs uppercase tracking-wider text-cream/50">Release year</label>
                <input type="number" className="input mt-1" value={editing.release_year || ''} onChange={(e) => setEditing({ ...editing, release_year: Number(e.target.value) })} />
              </div>
              <div>
                <label className="text-xs uppercase tracking-wider text-cream/50">Age rating</label>
                <select className="input mt-1" value={editing.age_rating} onChange={(e) => setEditing({ ...editing, age_rating: e.target.value })}>
                  {AGE_RATINGS.map((r) => <option key={r} value={r}>{r}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs uppercase tracking-wider text-cream/50">Total seasons</label>
                <input type="number" min={1} className="input mt-1" value={editing.total_seasons || 1} onChange={(e) => setEditing({ ...editing, total_seasons: Number(e.target.value) })} />
              </div>
              <div className="col-span-2">
                <label className="text-xs uppercase tracking-wider text-cream/50">Poster URL</label>
                <input className="input mt-1" value={editing.poster_url || ''} onChange={(e) => setEditing({ ...editing, poster_url: e.target.value })} />
              </div>
              <div className="col-span-2">
                <label className="text-xs uppercase tracking-wider text-cream/50">Backdrop URL</label>
                <input className="input mt-1" value={editing.backdrop_url || ''} onChange={(e) => setEditing({ ...editing, backdrop_url: e.target.value })} />
              </div>
              <div className="col-span-2">
                <label className="text-xs uppercase tracking-wider text-cream/50">Genres</label>
                <div className="mt-2 flex flex-wrap gap-2">
                  {genres.map((g) => {
                    const active = (editing.genre_ids || []).includes(g.genre_id)
                    return (
                      <button
                        key={g.genre_id} type="button"
                        onClick={() => toggleGenre(g.genre_id)}
                        className={`px-3 py-1 rounded-full text-xs border transition ${
                          active
                            ? 'bg-red-500 text-ink-950 border-red-500'
                            : 'bg-ink-800 text-cream/70 border-ink-700 hover:border-red-500'
                        }`}
                      >
                        {g.name}
                      </button>
                    )
                  })}
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 mt-5">
              <button className="btn-ghost" onClick={() => setEditing(null)}><X className="w-4 h-4" /> Cancel</button>
              <button className="btn-primary" onClick={save}><Save className="w-4 h-4" /> Save</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

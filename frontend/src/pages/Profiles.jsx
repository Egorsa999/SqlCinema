import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, Baby, Trash2 } from 'lucide-react'
import api from '../api.js'
import { useAuth } from '../store.js'

export default function Profiles() {
  const navigate = useNavigate()
  const { setProfile, user } = useAuth()
  const [profiles, setProfiles] = useState([])
  const [adding, setAdding] = useState(false)
  const [form, setForm] = useState({ profile_name: '', is_child: false })

  const load = async () => {
    const { data } = await api.get('/profiles')
    setProfiles(data)
  }
  useEffect(() => { load() }, [])

  const pick = (p) => {
    setProfile(p)
    navigate('/', { replace: true })
  }

  const add = async (e) => {
    e.preventDefault()
    await api.post('/profiles', form)
    setForm({ profile_name: '', is_child: false })
    setAdding(false)
    load()
  }

  const remove = async (p) => {
    if (!confirm(`Delete profile "${p.profile_name}"?`)) return
    try {
      await api.delete(`/profiles/${p.profile_id}`)
      load()
    } catch (err) {
      alert(err.response?.data?.detail || 'Cannot delete profile')
    }
  }

  return (
    <div className="min-h-screen bg-ink-900 flex flex-col items-center justify-center px-6 py-20 relative overflow-hidden">
      <div className="absolute inset-0 bg-green-glow" />
      <div className="absolute inset-0 bg-noise opacity-[0.06] mix-blend-overlay" />
      <div className="relative">
        <div className="text-center mb-12">
          <div className="text-xs uppercase tracking-marquee text-red-500 mb-3">Welcome to the show</div>
          <h1 className="font-display text-6xl md:text-7xl tracking-marquee">Who's watching?</h1>
          <div className="mx-auto mt-4 h-px w-32 bg-red-500/40" />
        </div>

        <div className="flex flex-wrap items-start justify-center gap-8 mb-10">
          {profiles.map((p) => (
            <div key={p.profile_id} className="group relative text-center">
              <button onClick={() => pick(p)} className="block">
                <div className="w-32 h-32 rounded-sm bg-gradient-to-br from-ink-700 to-ink-800 border border-ink-700 group-hover:border-red-500 group-hover:scale-105 transition-all flex items-center justify-center font-display text-7xl text-cream/90 group-hover:text-red-400 group-hover:shadow-glow relative overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-br from-red-500/5 via-transparent to-red-700/10" />
                  <div className="absolute top-2 left-2 right-2 h-px bg-red-500/30" />
                  <div className="absolute bottom-2 left-2 right-2 h-px bg-red-500/30" />
                  <span className="relative">{p.profile_name[0]?.toUpperCase()}</span>
                </div>
                <div className="mt-3 font-display text-xl tracking-marquee text-cream/85 group-hover:text-red-400 transition">
                  {p.profile_name}
                </div>
                {p.is_child && (
                  <div className="mt-1 text-xs text-cream/40 flex items-center justify-center gap-1">
                    <Baby className="w-3 h-3" /> Kids
                  </div>
                )}
              </button>
              {profiles.length > 1 && (
                <button
                  onClick={() => remove(p)}
                  className="absolute -top-2 -right-2 p-1.5 rounded-full bg-red-500/20 text-red-300 hover:bg-red-500/40 opacity-0 group-hover:opacity-100 transition-opacity"
                  title="Delete profile"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          ))}

          {!adding ? (
            <button
              onClick={() => setAdding(true)}
              className="w-32 h-32 rounded-sm border-2 border-dashed border-ink-700 hover:border-red-500 text-cream/40 hover:text-red-400 flex items-center justify-center transition"
            >
              <Plus className="w-8 h-8" />
            </button>
          ) : (
            <form onSubmit={add} className="card p-4 w-64 space-y-3">
              <input
                autoFocus required placeholder="Profile name"
                value={form.profile_name}
                onChange={(e) => setForm({ ...form, profile_name: e.target.value })}
                className="input"
              />
              <label className="flex items-center gap-2 text-sm text-cream/70">
                <input
                  type="checkbox" checked={form.is_child}
                  onChange={(e) => setForm({ ...form, is_child: e.target.checked })}
                /> Kids profile
              </label>
              <div className="flex gap-2">
                <button type="submit" className="btn-primary flex-1">Create</button>
                <button type="button" onClick={() => setAdding(false)} className="btn-ghost">Cancel</button>
              </div>
            </form>
          )}
        </div>

        <p className="text-center text-xs text-cream/40">
          Signed in as {user?.email}
        </p>
      </div>
    </div>
  )
}

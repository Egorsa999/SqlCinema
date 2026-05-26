import { useEffect, useState } from 'react'
import { Plus, X, Save, Archive, AlertCircle } from 'lucide-react'
import api, { apiError } from '../../api.js'

const empty = { plan_name: '', price: 9.99, max_resolution: '1080p', max_screens: 2, valid_from: '', valid_to: '' }

export default function AdminPlans() {
  const [plans, setPlans] = useState([])
  const [creating, setCreating] = useState(null)
  const [saveError, setSaveError] = useState('')

  const load = async () => {
    const { data } = await api.get('/admin/plans')
    setPlans(data)
  }
  useEffect(() => { load() }, [])

  const save = async () => {
    const payload = { ...creating }
    if (!payload.valid_from) delete payload.valid_from
    if (!payload.valid_to) delete payload.valid_to
    try {
      await api.post('/admin/plans', payload)
      setCreating(null)
      load()
    } catch (e) {
      setSaveError(apiError(e, 'Save failed'))
    }
  }

  const deactivate = async (p) => {
    if (!confirm(`Deactivate "${p.plan_name}"? Existing subscribers stay until expiry.`)) return
    await api.delete(`/admin/plans/${p.plan_id}`)
    load()
  }

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-display text-5xl tracking-marquee flex items-center gap-3"><span className="inline-block w-2.5 h-8 bg-red-500" /> Subscription Plans</h1>
        <button className="btn-primary" onClick={() => setCreating({ ...empty })}>
          <Plus className="w-4 h-4" /> New plan
        </button>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {plans.map((p) => {
          const active = !p.valid_to || new Date(p.valid_to) >= new Date()
          return (
            <div key={p.plan_id} className="card p-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs uppercase text-red-400 tracking-wider">{p.plan_name}</span>
                <span className={`badge ${active ? '' : 'text-red-300 bg-red-500/10'}`}>{active ? 'Active' : 'Retired'}</span>
              </div>
              <div className="font-display text-3xl">${Number(p.price).toFixed(2)}<span className="text-sm text-cream/40"> /mo</span></div>
              <div className="text-sm text-cream/60 mt-2">{p.max_resolution} · {p.max_screens} screens</div>
              <div className="text-xs text-cream/40 mt-1">From {p.valid_from} {p.valid_to ? `to ${p.valid_to}` : ''}</div>
              {active && (
                <button onClick={() => deactivate(p)} className="mt-4 btn-outline w-full">
                  <Archive className="w-4 h-4" /> Deactivate
                </button>
              )}
            </div>
          )
        })}
      </div>

      {creating && (
        <div className="fixed inset-0 bg-ink-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setCreating(null)}>
          <div className="card max-w-lg w-full p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-2xl">New plan</h2>
              <button onClick={() => { setCreating(null); setSaveError('') }} className="p-1 hover:text-red-400"><X className="w-5 h-5" /></button>
            </div>
            {saveError && (
              <div className="mb-3 flex items-center gap-2 px-3 py-2 bg-red-500/10 border border-red-500/30 text-red-300 text-sm">
                <AlertCircle className="w-4 h-4 flex-shrink-0" /> {saveError}
              </div>
            )}
            <div className="space-y-3">
              <div>
                <label className="text-xs uppercase text-cream/50">Name</label>
                <input className="input mt-1" value={creating.plan_name} onChange={(e) => setCreating({ ...creating, plan_name: e.target.value })} />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-xs uppercase text-cream/50">Price</label>
                  <input type="number" step="0.01" className="input mt-1" value={creating.price} onChange={(e) => setCreating({ ...creating, price: Number(e.target.value) })} />
                </div>
                <div>
                  <label className="text-xs uppercase text-cream/50">Resolution</label>
                  <select className="input mt-1" value={creating.max_resolution} onChange={(e) => setCreating({ ...creating, max_resolution: e.target.value })}>
                    <option>480p</option><option>720p</option><option>1080p</option><option>4K</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs uppercase text-cream/50">Screens</label>
                  <input type="number" min={1} className="input mt-1" value={creating.max_screens} onChange={(e) => setCreating({ ...creating, max_screens: Number(e.target.value) })} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs uppercase text-cream/50">Valid from</label>
                  <input type="date" className="input mt-1" value={creating.valid_from} onChange={(e) => setCreating({ ...creating, valid_from: e.target.value })} />
                </div>
                <div>
                  <label className="text-xs uppercase text-cream/50">Valid to (optional)</label>
                  <input type="date" className="input mt-1" value={creating.valid_to} onChange={(e) => setCreating({ ...creating, valid_to: e.target.value })} />
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-2 mt-5">
              <button className="btn-ghost" onClick={() => setCreating(null)}><X className="w-4 h-4" /> Cancel</button>
              <button className="btn-primary" onClick={save}><Save className="w-4 h-4" /> Create</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

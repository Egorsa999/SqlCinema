import { useEffect, useState } from 'react'
import { Trash2, Edit2, X, Save, Shield } from 'lucide-react'
import api from '../../api.js'

export default function AdminUsers() {
  const [data, setData] = useState({ items: [], total: 0 })
  const [q, setQ] = useState('')
  const [editing, setEditing] = useState(null)
  const [detail, setDetail] = useState(null)

  const load = async (query = q) => {
    const { data } = await api.get('/admin/users', { params: { q: query || undefined, limit: 100 } })
    setData(data)
  }
  useEffect(() => { load('') }, [])

  useEffect(() => {
    const t = setTimeout(() => load(q), 300)
    return () => clearTimeout(t)
  }, [q])

  const openDetail = async (userId) => {
    const { data } = await api.get(`/admin/users/${userId}`)
    setDetail(data)
  }

  const save = async () => {
    await api.patch(`/admin/users/${editing.user_id}`, {
      name: editing.name,
      surname: editing.surname,
      email: editing.email,
      country_id: editing.country_id,
      is_active: editing.is_active,
      is_admin: editing.is_admin,
    })
    setEditing(null)
    load()
  }

  const remove = async (u) => {
    if (!confirm(`Delete user ${u.email}? This cascades to profiles, ratings, history...`)) return
    try {
      await api.delete(`/admin/users/${u.user_id}`)
      load()
    } catch (e) {
      alert(e.response?.data?.detail || 'Delete failed')
    }
  }

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-5xl tracking-marquee flex items-center gap-3"><span className="inline-block w-2.5 h-8 bg-red-500" /> Users</h1>
          <p className="text-cream/50 text-sm">{data.total} total accounts</p>
        </div>
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search by name or email..."
          className="input w-72"
        />
      </div>

      <div className="card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-ink-800/60 text-cream/50 text-xs uppercase tracking-wider">
            <tr>
              <th className="text-left px-4 py-3">ID</th>
              <th className="text-left px-4 py-3">Name</th>
              <th className="text-left px-4 py-3">Email</th>
              <th className="text-left px-4 py-3">Country</th>
              <th className="text-left px-4 py-3">Plan</th>
              <th className="text-left px-4 py-3">Profiles</th>
              <th className="text-left px-4 py-3">Status</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {data.items.map((u) => (
              <tr key={u.user_id} className="border-t border-ink-700 hover:bg-ink-800/40 cursor-pointer" onClick={() => openDetail(u.user_id)}>
                <td className="px-4 py-3 text-cream/60 tabular-nums">{u.user_id}</td>
                <td className="px-4 py-3">{u.name} {u.surname}</td>
                <td className="px-4 py-3 text-cream/80">{u.email}</td>
                <td className="px-4 py-3 text-cream/60">{u.country_name}</td>
                <td className="px-4 py-3 text-cream/60">{u.plan_name || '—'}</td>
                <td className="px-4 py-3 text-cream/60">{u.profile_count}</td>
                <td className="px-4 py-3">
                  {u.is_admin && <span className="badge-red mr-1"><Shield className="w-3 h-3 mr-1" />Admin</span>}
                  <span className={`badge ${u.is_active ? '' : 'text-red-300 bg-red-500/15'}`}>
                    {u.is_active ? 'Active' : 'Disabled'}
                  </span>
                </td>
                <td className="px-4 py-3 text-right">
                  <button onClick={(e) => { e.stopPropagation(); setEditing({ ...u }) }} className="p-1.5 hover:text-red-400">
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button onClick={(e) => { e.stopPropagation(); remove(u) }} className="p-1.5 hover:text-red-400">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {editing && (
        <Modal onClose={() => setEditing(null)} title={`Edit user #${editing.user_id}`}>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Name">
              <input className="input" value={editing.name || ''} onChange={(e) => setEditing({ ...editing, name: e.target.value })} />
            </Field>
            <Field label="Surname">
              <input className="input" value={editing.surname || ''} onChange={(e) => setEditing({ ...editing, surname: e.target.value })} />
            </Field>
            <Field label="Email" full>
              <input className="input" value={editing.email || ''} onChange={(e) => setEditing({ ...editing, email: e.target.value })} />
            </Field>
            <Field label="Country ID">
              <input type="number" className="input" value={editing.country_id || ''} onChange={(e) => setEditing({ ...editing, country_id: Number(e.target.value) })} />
            </Field>
            <Field label="Status" full>
              <label className="inline-flex items-center gap-2 text-sm mr-4">
                <input type="checkbox" checked={!!editing.is_active} onChange={(e) => setEditing({ ...editing, is_active: e.target.checked })} />
                Active
              </label>
              <label className="inline-flex items-center gap-2 text-sm">
                <input type="checkbox" checked={!!editing.is_admin} onChange={(e) => setEditing({ ...editing, is_admin: e.target.checked })} />
                Admin
              </label>
            </Field>
          </div>
          <div className="flex justify-end gap-2 mt-5">
            <button className="btn-ghost" onClick={() => setEditing(null)}><X className="w-4 h-4" /> Cancel</button>
            <button className="btn-primary" onClick={save}><Save className="w-4 h-4" /> Save</button>
          </div>
        </Modal>
      )}

      {detail && (
        <Modal onClose={() => setDetail(null)} title={`User #${detail.user_id} · ${detail.email}`}>
          <div className="space-y-5 text-sm">
            <Section title="Profiles">
              <ul className="space-y-1">
                {detail.profiles.map((p) => (
                  <li key={p.profile_id} className="flex justify-between">
                    <span>{p.profile_name}{p.is_child ? ' (Kids)' : ''}</span>
                    <span className="text-cream/40">#{p.profile_id}</span>
                  </li>
                ))}
              </ul>
            </Section>
            <Section title="Subscriptions">
              <table className="w-full">
                <thead className="text-xs uppercase text-cream/40">
                  <tr><th className="text-left py-1">Plan</th><th className="text-left">From</th><th className="text-left">To</th><th className="text-left">Active</th></tr>
                </thead>
                <tbody>
                  {detail.subscriptions.map((s) => (
                    <tr key={s.subscription_id} className="border-t border-ink-700">
                      <td className="py-1">{s.plan_name}</td>
                      <td>{s.start_date}</td>
                      <td>{s.end_date || '—'}</td>
                      <td>{s.is_active ? 'Yes' : 'No'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Section>
            <Section title="Transactions">
              <table className="w-full">
                <thead className="text-xs uppercase text-cream/40">
                  <tr><th className="text-left py-1">Date</th><th className="text-left">Amount</th><th className="text-left">Status</th></tr>
                </thead>
                <tbody>
                  {detail.transactions.map((t) => (
                    <tr key={t.transaction_id} className="border-t border-ink-700">
                      <td className="py-1">{new Date(t.transaction_date).toLocaleString()}</td>
                      <td>${Number(t.amount).toFixed(2)}</td>
                      <td>{t.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Section>
          </div>
        </Modal>
      )}
    </div>
  )
}

const Field = ({ label, children, full }) => (
  <div className={full ? 'col-span-2' : ''}>
    <div className="text-xs uppercase tracking-wider text-cream/50 mb-1">{label}</div>
    {children}
  </div>
)

const Section = ({ title, children }) => (
  <div>
    <div className="text-xs uppercase tracking-wider text-red-400 mb-2">{title}</div>
    {children}
  </div>
)

const Modal = ({ title, children, onClose }) => (
  <div className="fixed inset-0 bg-ink-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={onClose}>
    <div className="card max-w-2xl w-full p-6 max-h-[90vh] overflow-auto" onClick={(e) => e.stopPropagation()}>
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-display text-2xl">{title}</h2>
        <button onClick={onClose} className="p-1 hover:text-red-400"><X className="w-5 h-5" /></button>
      </div>
      {children}
    </div>
  </div>
)

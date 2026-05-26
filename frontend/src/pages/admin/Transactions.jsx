import { useEffect, useState } from 'react'
import api from '../../api.js'

const STATUSES = ['pending', 'completed', 'failed', 'refunded']

export default function AdminTransactions() {
  const [data, setData] = useState({ items: [], total: 0 })
  const [filter, setFilter] = useState({ status: '', user_id: '' })

  const load = async () => {
    const params = { limit: 200 }
    if (filter.status) params.status_filter = filter.status
    if (filter.user_id) params.user_id = filter.user_id
    const { data } = await api.get('/admin/transactions', { params })
    setData(data)
  }
  useEffect(() => { load() }, [filter])

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-5xl tracking-marquee flex items-center gap-3"><span className="inline-block w-2.5 h-8 bg-red-500" /> Transactions</h1>
          <p className="text-cream/50 text-sm">{data.total} entries</p>
        </div>
        <div className="flex gap-3">
          <select className="input w-44" value={filter.status} onChange={(e) => setFilter({ ...filter, status: e.target.value })}>
            <option value="">All statuses</option>
            {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
          <input className="input w-36" type="number" placeholder="user_id"
                 value={filter.user_id} onChange={(e) => setFilter({ ...filter, user_id: e.target.value })} />
        </div>
      </div>

      <div className="card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-ink-800/60 text-cream/50 text-xs uppercase tracking-wider">
            <tr>
              <th className="text-left px-4 py-3">ID</th>
              <th className="text-left px-4 py-3">User</th>
              <th className="text-left px-4 py-3">Plan</th>
              <th className="text-right px-4 py-3">Amount</th>
              <th className="text-left px-4 py-3">Date</th>
              <th className="text-left px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody>
            {data.items.map((t) => (
              <tr key={t.transaction_id} className="border-t border-ink-700">
                <td className="px-4 py-3 text-cream/60 tabular-nums">{t.transaction_id}</td>
                <td className="px-4 py-3">
                  <div>{t.email}</div>
                  <div className="text-xs text-cream/40">#{t.user_id}</div>
                </td>
                <td className="px-4 py-3 text-cream/70">{t.plan_name || '—'}</td>
                <td className="px-4 py-3 text-right tabular-nums font-medium">${Number(t.amount).toFixed(2)}</td>
                <td className="px-4 py-3 text-cream/60">{new Date(t.transaction_date).toLocaleString()}</td>
                <td className="px-4 py-3">
                  <span className={`badge ${t.status === 'completed' ? 'badge-red' : t.status === 'failed' ? 'text-red-300 bg-red-500/10' : ''}`}>
                    {t.status}
                  </span>
                </td>
              </tr>
            ))}
            {data.items.length === 0 && (
              <tr><td colSpan={6} className="text-center py-6 text-cream/40">No transactions.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

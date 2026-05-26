import { useEffect, useState } from 'react'
import { Check, AlertCircle, Loader2 } from 'lucide-react'
import api, { apiError } from '../api.js'
import { useAuth } from '../store.js'

export default function Account() {
  const user = useAuth((s) => s.user)
  const [plans, setPlans] = useState([])
  const [current, setCurrent] = useState(null)
  const [transactions, setTransactions] = useState([])
  const [buying, setBuying] = useState(null)
  const [error, setError] = useState('')

  const load = async () => {
    const [p, cur, tx] = await Promise.all([
      api.get('/subscriptions/plans').then((r) => r.data),
      api.get('/subscriptions/me').then((r) => r.data).catch(() => null),
      api.get('/subscriptions/transactions').then((r) => r.data),
    ])
    setPlans(p)
    setCurrent(cur)
    setTransactions(tx)
  }
  useEffect(() => { load() }, [])

  const purchase = async (plan) => {
    setBuying(plan.plan_id)
    setError('')
    try {
      await api.post('/subscriptions/purchase', {
        plan_id: plan.plan_id,
        amount: plan.price,
      })
      await load()
    } catch (e) {
      setError(apiError(e, 'Payment failed. Please try again.'))
    } finally {
      setBuying(null)
    }
  }

  return (
    <div className="px-6 lg:px-12 pt-10 max-w-6xl mx-auto pb-20">
      <h1 className="font-display text-6xl tracking-marquee flex items-center gap-4 mb-2">
        <span className="inline-block w-3 h-10 bg-red-500" />
        Account
      </h1>
      <p className="text-cream/50 mb-10 uppercase tracking-marquee text-xs">Manage subscription · profiles · billing</p>

      <section className="mb-10">
        <h2 className="font-display text-3xl tracking-marquee mb-4 flex items-center gap-2">
          <span className="inline-block w-2 h-6 bg-red-500" /> Profile
        </h2>
        <div className="card p-6 grid sm:grid-cols-2 gap-4">
          <div>
            <div className="text-xs uppercase text-cream/40">Name</div>
            <div className="text-lg">{user?.name} {user?.surname}</div>
          </div>
          <div>
            <div className="text-xs uppercase text-cream/40">Email</div>
            <div className="text-lg">{user?.email}</div>
          </div>
        </div>
      </section>

      <section className="mb-10">
        <h2 className="font-display text-3xl tracking-marquee mb-4 flex items-center gap-2">
          <span className="inline-block w-2 h-6 bg-red-500" /> Current subscription
        </h2>
        {current ? (
          <div className="card p-6 flex items-center justify-between gap-4 flex-wrap">
            <div>
              <div className="text-xs uppercase text-red-400 tracking-wider">{current.plan_name}</div>
              <div className="text-2xl font-display mt-1">${Number(current.price).toFixed(2)} / mo</div>
              <div className="text-sm text-cream/50 mt-1">
                {current.max_resolution} · up to {current.max_screens} screen{current.max_screens > 1 ? 's' : ''}
              </div>
            </div>
            <div className="text-sm text-cream/70 text-right">
              <div>Started: <span className="text-cream">{current.start_date}</span></div>
              <div>Renews: <span className="text-cream">{current.end_date || '—'}</span></div>
            </div>
          </div>
        ) : (
          <div className="card p-6 text-cream/60">No active subscription — pick a plan below.</div>
        )}
      </section>

      <section className="mb-10">
        <h2 className="font-display text-3xl tracking-marquee mb-4 flex items-center gap-2">
          <span className="inline-block w-2 h-6 bg-red-500" /> Plans
        </h2>
        {error && (
          <div className="mb-4 flex items-start gap-2 px-3 py-2.5 bg-red-500/10 border border-red-500/40 text-red-300 text-sm">
            <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}
        <div className="grid sm:grid-cols-3 gap-4">
          {plans.map((p) => {
            const isCurrent = current?.plan_id === p.plan_id
            return (
              <div key={p.plan_id} className={`card p-6 transition ${isCurrent ? 'border-red-500 shadow-glow' : ''}`}>
                <div className="text-xs uppercase tracking-wider text-red-400">{p.plan_name}</div>
                <div className="text-3xl font-display mt-2">${Number(p.price).toFixed(2)}</div>
                <div className="text-xs text-cream/40">per month</div>
                <ul className="mt-4 space-y-2 text-sm text-cream/80">
                  <li className="flex items-center gap-2"><Check className="w-4 h-4 text-red-400" /> {p.max_resolution} quality</li>
                  <li className="flex items-center gap-2"><Check className="w-4 h-4 text-red-400" /> {p.max_screens} screen{p.max_screens > 1 ? 's' : ''}</li>
                  <li className="flex items-center gap-2"><Check className="w-4 h-4 text-red-400" /> Unlimited library</li>
                </ul>
                <button
                  onClick={() => purchase(p)}
                  disabled={buying === p.plan_id || isCurrent}
                  className={`mt-5 w-full ${isCurrent ? 'btn-outline' : 'btn-primary'}`}
                >
                  {isCurrent ? 'Current plan' : buying === p.plan_id ? 'Processing…' : 'Choose plan'}
                </button>
              </div>
            )
          })}
        </div>
      </section>

      <section>
        <h2 className="font-display text-3xl tracking-marquee mb-4 flex items-center gap-2">
          <span className="inline-block w-2 h-6 bg-red-500" /> Transactions
        </h2>
        <div className="card overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-ink-800/60 text-cream/50 text-xs uppercase tracking-wider">
              <tr>
                <th className="text-left px-4 py-3">Date</th>
                <th className="text-left px-4 py-3">Plan</th>
                <th className="text-right px-4 py-3">Amount</th>
                <th className="text-left px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {transactions.map((t) => (
                <tr key={t.transaction_id} className="border-t border-ink-700">
                  <td className="px-4 py-3 text-cream/70">{new Date(t.transaction_date).toLocaleString()}</td>
                  <td className="px-4 py-3">{t.plan_name || '—'}</td>
                  <td className="px-4 py-3 text-right tabular-nums">${Number(t.amount).toFixed(2)}</td>
                  <td className="px-4 py-3">
                    <span className={`badge ${t.status === 'completed' ? 'badge-red' : ''}`}>{t.status}</span>
                  </td>
                </tr>
              ))}
              {transactions.length === 0 && (
                <tr><td colSpan={4} className="text-center py-6 text-cream/40">No transactions yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}

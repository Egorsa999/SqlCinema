import { useEffect, useState } from 'react'
import { Users, Film, CreditCard, TrendingUp, Receipt, Activity } from 'lucide-react'
import api from '../../api.js'

const Card = ({ icon: Icon, label, value, hint }) => (
  <div className="card p-5">
    <div className="flex items-center justify-between mb-3">
      <div className="text-xs uppercase tracking-wider text-cream/50">{label}</div>
      <Icon className="w-4 h-4 text-red-500" />
    </div>
    <div className="font-display text-3xl">{value ?? '—'}</div>
    {hint && <div className="text-xs text-cream/40 mt-1">{hint}</div>}
  </div>
)

export default function Dashboard() {
  const [stats, setStats] = useState(null)

  useEffect(() => { api.get('/admin/stats').then(({ data }) => setStats(data)) }, [])

  return (
    <div className="p-8">
      <div className="flex items-center gap-3 mb-1">
        <span className="inline-block w-2.5 h-8 bg-red-500" />
        <h1 className="font-display text-5xl tracking-marquee">Dashboard</h1>
      </div>
      <p className="text-cream/40 mb-8 uppercase tracking-marquee text-xs ml-5">Platform overview</p>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        <Card icon={Users}      label="Users"               value={stats?.users}                hint={`${stats?.active_users ?? 0} active`} />
        <Card icon={CreditCard} label="Active subscriptions" value={stats?.active_subscriptions} />
        <Card icon={Film}       label="Total content"        value={stats?.content}              hint={`${stats?.movies ?? 0} movies · ${stats?.series ?? 0} series`} />
        <Card icon={Receipt}    label="Transactions today"   value={stats?.transactions_today} />
        <Card icon={TrendingUp} label="Revenue (30d)"        value={stats ? `$${Number(stats.revenue_30d).toFixed(2)}` : null} />
        <Card icon={Activity}   label="Revenue (all-time)"   value={stats ? `$${Number(stats.revenue_total).toFixed(2)}` : null} />
      </div>

      <div className="mt-10 card p-6">
        <h3 className="font-display text-xl mb-2">Quick info</h3>
        <p className="text-cream/60 text-sm leading-relaxed">
          This admin panel is built directly on top of the PostgreSQL schema. All read endpoints use
          the dedicated views (<code className="text-red-400">v_active_subscriptions</code>,{' '}
          <code className="text-red-400">v_content_details</code>,{' '}
          <code className="text-red-400">v_trending_content</code>,{' '}
          <code className="text-red-400">v_user_watch_statistics</code>), while writes are
          parameterized. The DB Viewer lets you run read-only SQL against any table or view.
        </p>
      </div>
    </div>
  )
}

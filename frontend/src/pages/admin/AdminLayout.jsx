import { NavLink, Outlet, Link } from 'react-router-dom'
import { LayoutDashboard, Users, Film, CreditCard, Receipt, Database, ArrowLeft, Shield } from 'lucide-react'
import { useAuth } from '../../store.js'

export default function AdminLayout() {
  const user = useAuth((s) => s.user)

  const linkCls = ({ isActive }) =>
    `flex items-center gap-3 px-4 py-2.5 text-sm uppercase tracking-marquee font-display transition ${
      isActive
        ? 'bg-red-500 text-white'
        : 'text-cream/70 hover:bg-ink-800 hover:text-white border-l-2 border-transparent hover:border-red-500'
    }`

  return (
    <div className="min-h-screen bg-ink-950 flex">
      <aside className="w-64 bg-ink-900 border-r border-ink-800 flex flex-col">
        <Link to="/admin" className="px-6 py-5 border-b border-ink-800 flex items-center gap-3">
          <Shield className="w-5 h-5 text-red-500" strokeWidth={2.5} />
          <div>
            <div className="flex items-baseline gap-1.5 font-display text-xl leading-none tracking-marquee">
              <span className="text-red-500">SQL</span>
              <span className="text-white">CINEMA</span>
            </div>
            <div className="text-[10px] uppercase tracking-marquee text-cream/40 mt-1">Admin Console</div>
          </div>
        </Link>

        <nav className="p-3 space-y-1 flex-1">
          <NavLink to="/admin" end className={linkCls}>
            <LayoutDashboard className="w-4 h-4" /> Dashboard
          </NavLink>
          <NavLink to="/admin/users" className={linkCls}>
            <Users className="w-4 h-4" /> Users
          </NavLink>
          <NavLink to="/admin/content" className={linkCls}>
            <Film className="w-4 h-4" /> Content
          </NavLink>
          <NavLink to="/admin/plans" className={linkCls}>
            <CreditCard className="w-4 h-4" /> Plans
          </NavLink>
          <NavLink to="/admin/transactions" className={linkCls}>
            <Receipt className="w-4 h-4" /> Transactions
          </NavLink>
          <NavLink to="/admin/db" className={linkCls}>
            <Database className="w-4 h-4" /> DB Viewer
          </NavLink>
        </nav>

        <div className="p-3 border-t border-ink-800">
          <Link to="/" className="flex items-center gap-2 text-xs text-cream/60 hover:text-red-400 px-2 py-2">
            <ArrowLeft className="w-3 h-3" /> Back to app
          </Link>
          <div className="px-2 mt-2 text-xs">
            <div className="text-cream/40 uppercase tracking-wider">Signed in</div>
            <div className="truncate">{user?.email}</div>
          </div>
        </div>
      </aside>

      <main className="flex-1 overflow-x-auto">
        <Outlet />
      </main>
    </div>
  )
}

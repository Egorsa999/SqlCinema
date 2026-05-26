import { Outlet } from 'react-router-dom'
import Navbar from './Navbar.jsx'

export default function Layout() {
  return (
    <div className="min-h-screen bg-ink-900 text-cream relative">
      {/* faint film-grain across the whole app */}
      <div className="fixed inset-0 bg-noise opacity-[0.06] pointer-events-none z-0 mix-blend-overlay" />
      {/* atmospheric green/red glow behind everything */}
      <div className="fixed inset-0 pointer-events-none z-0 bg-green-glow" />

      <Navbar />
      <main className="relative z-10 pb-20">
        <Outlet />
      </main>

      <footer className="relative z-10 border-t border-ink-800 mt-16 py-10 text-center">
        <div className="flex items-center justify-center gap-2">
          <div className="h-px w-12 bg-red-500/40" />
          <div className="font-display text-xl tracking-marquee">
            <span className="text-red-500">SQL</span> <span className="text-cream/80">CINEMA</span>
          </div>
          <div className="h-px w-12 bg-red-500/40" />
        </div>
        <div className="mt-3 text-[10px] uppercase tracking-marquee text-cream/40">
          University Database Project · Stage 2
        </div>
      </footer>
    </div>
  )
}

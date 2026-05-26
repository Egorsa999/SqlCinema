import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { Film, User, LogOut, Shield, Users as UsersIcon, Bookmark } from 'lucide-react'
import { useAuth } from '../store.js'
import SearchBar from './SearchBar.jsx'

export default function Navbar() {
  const navigate = useNavigate()
  const { user, profile, logout, isAdmin } = useAuth()
  const [scrolled, setScrolled] = useState(false)
  const [menu, setMenu] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const linkCls = ({ isActive }) =>
    `font-display text-base tracking-marquee transition-colors relative pb-0.5 ${
      isActive
        ? 'text-red-500'
        : 'text-cream/80 hover:text-white'
    }`

  return (
    <header
      className={`sticky top-0 z-50 transition-all duration-300 border-b ${
        scrolled
          ? 'bg-ink-900/95 backdrop-blur-xl border-ink-700'
          : 'bg-gradient-to-b from-ink-900 to-transparent border-transparent'
      }`}
    >
      <div className="max-w-[1600px] mx-auto px-6 lg:px-12 h-16 flex items-center gap-8">
        <Link to="/" className="flex items-center gap-2.5 group">
          <Film className="w-6 h-6 text-red-500 group-hover:rotate-12 transition-transform" strokeWidth={2.5} />
          <span className="flex items-baseline gap-1.5 font-display text-3xl leading-none tracking-marquee">
            <span className="text-red-500">SQL</span>
            <span className="text-white">CINEMA</span>
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-6">
          <NavLink to="/" end className={linkCls}>Home</NavLink>
          <NavLink to="/browse" className={linkCls}>Browse</NavLink>
          <NavLink to="/watchlist" className={linkCls}>
            <span className="inline-flex items-center gap-1.5">
              <Bookmark className="w-4 h-4" /> My List
            </span>
          </NavLink>
          <NavLink to="/account" className={linkCls}>Account</NavLink>
          {isAdmin() && (
            <NavLink to="/admin" className={linkCls}>
              <span className="inline-flex items-center gap-1.5">
                <Shield className="w-4 h-4" /> Admin
              </span>
            </NavLink>
          )}
        </nav>

        <div className="flex-1" />

        <SearchBar />

        <div className="relative">
          <button
            onClick={() => setMenu((m) => !m)}
            className="flex items-center gap-2 px-2 py-1.5 rounded-sm hover:bg-ink-800 transition"
          >
            <div className="w-9 h-9 rounded-sm bg-red-500 flex items-center justify-center text-white font-display text-xl tracking-tight">
              {profile?.profile_name?.[0]?.toUpperCase() || user?.name?.[0]?.toUpperCase() || 'U'}
            </div>
            <span className="hidden sm:inline text-sm text-cream/80">{profile?.profile_name || user?.name}</span>
          </button>
          {menu && (
            <div
              className="absolute right-0 top-full mt-2 w-56 card p-1 animate-fadeIn"
              onMouseLeave={() => setMenu(false)}
            >
              <div className="px-3 py-2 border-b border-ink-700 mb-1">
                <div className="text-sm font-medium">{user?.name} {user?.surname}</div>
                <div className="text-xs text-cream/50">{user?.email}</div>
              </div>
              <button
                className="w-full flex items-center gap-2 px-3 py-2 text-sm hover:bg-ink-700 rounded-sm"
                onClick={() => { setMenu(false); navigate('/watchlist') }}
              >
                <Bookmark className="w-4 h-4" /> My List
              </button>
              <button
                className="w-full flex items-center gap-2 px-3 py-2 text-sm hover:bg-ink-700 rounded-sm"
                onClick={() => { setMenu(false); navigate('/profiles') }}
              >
                <UsersIcon className="w-4 h-4" /> Switch profile
              </button>
              <button
                className="w-full flex items-center gap-2 px-3 py-2 text-sm hover:bg-ink-700 rounded-sm"
                onClick={() => { setMenu(false); navigate('/account') }}
              >
                <User className="w-4 h-4" /> Account
              </button>
              {isAdmin() && (
                <button
                  className="w-full flex items-center gap-2 px-3 py-2 text-sm hover:bg-ink-700 rounded-sm"
                  onClick={() => { setMenu(false); navigate('/admin') }}
                >
                  <Shield className="w-4 h-4" /> Admin panel
                </button>
              )}
              <button
                className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-300 hover:bg-red-500 hover:text-white rounded-sm"
                onClick={() => { logout(); navigate('/auth/login') }}
              >
                <LogOut className="w-4 h-4" /> Sign out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}

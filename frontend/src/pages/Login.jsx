import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { Film, AlertCircle } from 'lucide-react'
import api, { apiError } from '../api.js'
import { useAuth } from '../store.js'

export default function Login() {
  const navigate = useNavigate()
  const location = useLocation()
  const login = useAuth((s) => s.login)
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const { data } = await api.post('/auth/login', form)
      login(data)
      const to = location.state?.from?.pathname || '/profiles'
      navigate(to, { replace: true })
    } catch (err) {
      setError(apiError(err, 'Login failed. Please check your credentials.'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-ink-900 relative overflow-hidden">
      <div className="absolute inset-0 bg-green-glow" />
      <div className="absolute inset-0 bg-noise opacity-[0.07] mix-blend-overlay" />
      <div className="absolute -top-40 -left-40 w-[600px] h-[600px] rounded-full bg-red-500/8 blur-3xl" />
      <div className="absolute -bottom-40 -right-40 w-[600px] h-[600px] rounded-full" style={{ background: 'rgba(94,130,40,0.10)', filter: 'blur(80px)' }} />

      <div className="relative z-10 w-full max-w-md p-10 card">
        <Link to="/" className="flex items-baseline gap-2 justify-center mb-6">
          <Film className="w-8 h-8 text-red-500 self-center" strokeWidth={2.5} />
          <span className="flex items-baseline gap-1.5 font-display text-4xl leading-none tracking-marquee">
            <span className="text-red-500">SQL</span>
            <span className="text-white">CINEMA</span>
          </span>
        </Link>
        <h1 className="font-display text-4xl text-center mb-1 tracking-marquee">Welcome back</h1>
        <p className="text-center text-sm text-cream/50 mb-8 uppercase tracking-marquee">Sign in to continue</p>

        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="text-xs uppercase tracking-wider text-cream/60 mb-1.5 block">Email</label>
            <input
              type="email" required value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="input" autoFocus
            />
          </div>
          <div>
            <label className="text-xs uppercase tracking-wider text-cream/60 mb-1.5 block">Password</label>
            <input
              type="password" required value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="input"
            />
          </div>
          {error && (
            <div className="flex items-start gap-2 px-3 py-2.5 bg-red-500/10 border border-red-500/40 text-red-300 text-sm">
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}
          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading ? 'Signing in...' : 'Sign in'}
          </button>
        </form>

        <div className="mt-6 text-center text-sm text-cream/60">
          New here? <Link to="/auth/register" className="text-red-400 hover:underline">Create an account</Link>
        </div>

        <div className="mt-6 pt-6 border-t border-ink-700 text-xs text-cream/50 space-y-1.5">
          <div className="uppercase tracking-marquee text-red-500/90 font-semibold">Demo credentials</div>
          <div className="flex justify-between"><span>Admin</span><span className="text-cream/80 font-mono">admin@sqlcinema.com / admin123</span></div>
          <div className="flex justify-between"><span>User</span><span className="text-cream/80 font-mono">john.smith@example.com / password123</span></div>
        </div>
      </div>
    </div>
  )
}

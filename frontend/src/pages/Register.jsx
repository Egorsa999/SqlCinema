import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Film } from 'lucide-react'
import api from '../api.js'
import { useAuth } from '../store.js'

export default function Register() {
  const navigate = useNavigate()
  const login = useAuth((s) => s.login)
  const [form, setForm] = useState({
    name: '', surname: '', email: '', password: '', country_id: '',
  })
  const [countries, setCountries] = useState([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    api.get('/countries').then(({ data }) => {
      setCountries(data)
      if (data[0]) setForm((f) => ({ ...f, country_id: data[0].country_id }))
    })
  }, [])

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const payload = { ...form, country_id: Number(form.country_id) }
      const { data } = await api.post('/auth/register', payload)
      login(data)
      navigate('/profiles', { replace: true })
    } catch (err) {
      setError(err.response?.data?.detail || 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-ink-900 relative overflow-hidden py-10">
      <div className="absolute inset-0 bg-green-glow" />
      <div className="absolute inset-0 bg-noise opacity-[0.07] mix-blend-overlay" />
      <div className="absolute -top-40 -right-40 w-[600px] h-[600px] rounded-full bg-red-500/8 blur-3xl" />
      <div className="absolute -bottom-40 -left-40 w-[600px] h-[600px] rounded-full" style={{ background: 'rgba(94,130,40,0.10)', filter: 'blur(80px)' }} />

      <div className="relative z-10 w-full max-w-md p-10 card">
        <Link to="/" className="flex items-baseline gap-2 justify-center mb-6">
          <Film className="w-8 h-8 text-red-500 self-center" strokeWidth={2.5} />
          <span className="flex items-baseline gap-1.5 font-display text-4xl leading-none tracking-marquee">
            <span className="text-red-500">SQL</span>
            <span className="text-white">CINEMA</span>
          </span>
        </Link>
        <h1 className="font-display text-4xl text-center mb-1 tracking-marquee">Create account</h1>
        <p className="text-center text-sm text-cream/50 mb-6 uppercase tracking-marquee">Join the underground</p>

        <form onSubmit={submit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs uppercase tracking-wider text-cream/60 mb-1.5 block">Name</label>
              <input required value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })} className="input" />
            </div>
            <div>
              <label className="text-xs uppercase tracking-wider text-cream/60 mb-1.5 block">Surname</label>
              <input required value={form.surname}
                onChange={(e) => setForm({ ...form, surname: e.target.value })} className="input" />
            </div>
          </div>
          <div>
            <label className="text-xs uppercase tracking-wider text-cream/60 mb-1.5 block">Email</label>
            <input type="email" required value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })} className="input" />
          </div>
          <div>
            <label className="text-xs uppercase tracking-wider text-cream/60 mb-1.5 block">Password</label>
            <input type="password" required minLength={6} value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })} className="input" />
          </div>
          <div>
            <label className="text-xs uppercase tracking-wider text-cream/60 mb-1.5 block">Country</label>
            <select value={form.country_id}
              onChange={(e) => setForm({ ...form, country_id: e.target.value })} className="input">
              {countries.map((c) => <option key={c.country_id} value={c.country_id}>{c.name}</option>)}
            </select>
          </div>
          {error && <div className="text-sm text-red-400">{error}</div>}
          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading ? 'Creating...' : 'Create account'}
          </button>
        </form>
        <div className="mt-6 text-center text-sm text-cream/60">
          Already have an account? <Link to="/auth/login" className="text-red-400 hover:underline">Sign in</Link>
        </div>
      </div>
    </div>
  )
}

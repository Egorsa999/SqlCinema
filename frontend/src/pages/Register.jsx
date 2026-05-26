import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Film, AlertCircle } from 'lucide-react'
import api, { apiError } from '../api.js'
import { useAuth } from '../store.js'

export default function Register() {
  const navigate = useNavigate()
  const login = useAuth((s) => s.login)
  const [form, setForm] = useState({
    name: '', surname: '', email: '', password: '', country_id: '',
  })
  const [countries, setCountries] = useState([])
  const [countriesError, setCountriesError] = useState(false)
  const [errors, setErrors] = useState({})
  const [globalError, setGlobalError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    api.get('/countries')
      .then(({ data }) => {
        setCountries(data)
        if (data[0]) setForm((f) => ({ ...f, country_id: data[0].country_id }))
      })
      .catch(() => setCountriesError(true))
  }, [])

  const validate = () => {
    const e = {}
    if (!form.name.trim()) e.name = 'Name is required'
    if (!form.surname.trim()) e.surname = 'Surname is required'
    if (!form.email.trim()) e.email = 'Email is required'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = 'Enter a valid email address'
    if (!form.password) e.password = 'Password is required'
    else if (form.password.length < 6) e.password = 'Password must be at least 6 characters'
    if (!form.country_id) e.country_id = 'Select a country'
    return e
  }

  const submit = async (e) => {
    e.preventDefault()
    setGlobalError('')
    const fieldErrors = validate()
    if (Object.keys(fieldErrors).length > 0) { setErrors(fieldErrors); return }
    setErrors({})
    setLoading(true)
    try {
      const payload = { ...form, country_id: Number(form.country_id) }
      const { data } = await api.post('/auth/register', payload)
      login(data)
      navigate('/profiles', { replace: true })
    } catch (err) {
      const msg = apiError(err)
      // Surface field-specific messages inline when possible
      if (msg.toLowerCase().includes('email')) {
        setErrors({ email: msg })
      } else {
        setGlobalError(msg)
      }
    } finally {
      setLoading(false)
    }
  }

  const field = (key) => ({
    value: form[key],
    onChange: (e) => {
      setForm({ ...form, [key]: e.target.value })
      if (errors[key]) setErrors({ ...errors, [key]: '' })
    },
    className: `input${errors[key] ? ' border-red-500 focus:border-red-500' : ''}`,
  })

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

        {globalError && (
          <div className="mb-4 flex items-start gap-2 px-3 py-2.5 bg-red-500/10 border border-red-500/40 text-red-300 text-sm">
            <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <span>{globalError}</span>
          </div>
        )}

        {countriesError && (
          <div className="mb-4 px-3 py-2 bg-red-500/10 border border-red-500/40 text-red-300 text-sm">
            Could not load countries. Please refresh and try again.
          </div>
        )}

        <form onSubmit={submit} className="space-y-4" noValidate>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs uppercase tracking-wider text-cream/60 mb-1.5 block">Name</label>
              <input required autoComplete="given-name" {...field('name')} />
              {errors.name && <p className="text-red-400 text-xs mt-1">{errors.name}</p>}
            </div>
            <div>
              <label className="text-xs uppercase tracking-wider text-cream/60 mb-1.5 block">Surname</label>
              <input required autoComplete="family-name" {...field('surname')} />
              {errors.surname && <p className="text-red-400 text-xs mt-1">{errors.surname}</p>}
            </div>
          </div>
          <div>
            <label className="text-xs uppercase tracking-wider text-cream/60 mb-1.5 block">Email</label>
            <input type="email" required autoComplete="email" {...field('email')} />
            {errors.email && <p className="text-red-400 text-xs mt-1">{errors.email}</p>}
          </div>
          <div>
            <label className="text-xs uppercase tracking-wider text-cream/60 mb-1.5 block">Password</label>
            <input type="password" required autoComplete="new-password" {...field('password')} />
            {errors.password && <p className="text-red-400 text-xs mt-1">{errors.password}</p>}
            {!errors.password && <p className="text-cream/30 text-xs mt-1">At least 6 characters</p>}
          </div>
          <div>
            <label className="text-xs uppercase tracking-wider text-cream/60 mb-1.5 block">Country</label>
            <select
              value={form.country_id}
              onChange={(e) => {
                setForm({ ...form, country_id: e.target.value })
                if (errors.country_id) setErrors({ ...errors, country_id: '' })
              }}
              className={`input${errors.country_id ? ' border-red-500' : ''}`}
              disabled={countriesError}
            >
              {countries.length === 0 && <option value="">Loading…</option>}
              {countries.map((c) => <option key={c.country_id} value={c.country_id}>{c.name}</option>)}
            </select>
            {errors.country_id && <p className="text-red-400 text-xs mt-1">{errors.country_id}</p>}
          </div>

          <button type="submit" disabled={loading || countriesError} className="btn-primary w-full mt-2">
            {loading ? 'Creating account…' : 'Create account'}
          </button>
        </form>

        <div className="mt-6 text-center text-sm text-cream/60">
          Already have an account?{' '}
          <Link to="/auth/login" className="text-red-400 hover:text-red-300">Sign in</Link>
        </div>
      </div>
    </div>
  )
}

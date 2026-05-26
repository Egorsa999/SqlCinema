import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../store.js'

export default function ProtectedRoute() {
  const token = useAuth((s) => s.token)
  const profile = useAuth((s) => s.profile)
  const location = useLocation()

  if (!token) return <Navigate to="/auth/login" state={{ from: location }} replace />
  // require a profile to be selected, except on /profiles and /account
  const exempt = ['/profiles', '/account']
  const isExempt = exempt.some((p) => location.pathname.startsWith(p))
  if (!profile && !isExempt) return <Navigate to="/profiles" replace />
  return <Outlet />
}

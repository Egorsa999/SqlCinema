import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../store.js'

export default function AdminRoute() {
  const user = useAuth((s) => s.user)
  if (!user?.is_admin) return <Navigate to="/" replace />
  return <Outlet />
}

import { Navigate, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout.jsx'
import AdminLayout from './pages/admin/AdminLayout.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import AdminRoute from './components/AdminRoute.jsx'

import Home from './pages/Home.jsx'
import Browse from './pages/Browse.jsx'
import ContentDetail from './pages/ContentDetail.jsx'
import Watch from './pages/Watch.jsx'
import Profiles from './pages/Profiles.jsx'
import Account from './pages/Account.jsx'
import Watchlist from './pages/Watchlist.jsx'
import Login from './pages/Login.jsx'
import Register from './pages/Register.jsx'

import Dashboard from './pages/admin/Dashboard.jsx'
import AdminUsers from './pages/admin/Users.jsx'
import AdminContent from './pages/admin/Content.jsx'
import AdminPlans from './pages/admin/Plans.jsx'
import AdminTransactions from './pages/admin/Transactions.jsx'
import AdminDbViewer from './pages/admin/DbViewer.jsx'

export default function App() {
  return (
    <Routes>
      <Route path="/auth/login" element={<Login />} />
      <Route path="/auth/register" element={<Register />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />
          <Route path="/browse" element={<Browse />} />
          <Route path="/content/:id" element={<ContentDetail />} />
          <Route path="/watch/:episodeId" element={<Watch />} />
          <Route path="/profiles" element={<Profiles />} />
          <Route path="/account" element={<Account />} />
          <Route path="/watchlist" element={<Watchlist />} />
        </Route>

        <Route element={<AdminRoute />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<Dashboard />} />
            <Route path="users" element={<AdminUsers />} />
            <Route path="content" element={<AdminContent />} />
            <Route path="plans" element={<AdminPlans />} />
            <Route path="transactions" element={<AdminTransactions />} />
            <Route path="db" element={<AdminDbViewer />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

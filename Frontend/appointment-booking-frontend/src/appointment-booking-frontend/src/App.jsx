import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import VendorBookingPage from './pages/public/VendorBookingPage'
import TrackBookingPage  from './pages/public/TrackBookingPage'
import NotFoundPage      from './pages/public/NotFoundPage'

// Protected route wrapper
function ProtectedRoute({ children, role }) {
  const { isAuthenticated, isVendor, isAdmin } = useAuth()

  if (!isAuthenticated) return <Navigate to="/vendor/login" replace />
  if (role === 'VENDOR' && !isVendor) return <Navigate to="/vendor/login" replace />
  if (role === 'ADMIN'  && !isAdmin)  return <Navigate to="/admin/login" replace />

  return children
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* ── Public ─────────────────────────────────────────── */}
        <Route path="/book/:slug" element={<VendorBookingPage />} />
        <Route path="/track"     element={<TrackBookingPage />} />

        {/* ── Vendor (Phase 12) ──────────────────────────────── */}
        {/* <Route path="/vendor/login"     element={<VendorLoginPage />} /> */}
        {/* <Route path="/vendor/dashboard" element={
          <ProtectedRoute role="VENDOR"><VendorDashboard /></ProtectedRoute>
        } /> */}

        {/* ── Admin (Phase 13) ──────────────────────────────── */}
        {/* <Route path="/admin/login"     element={<AdminLoginPage />} /> */}
        {/* <Route path="/admin/dashboard" element={
          <ProtectedRoute role="ADMIN"><AdminDashboard /></ProtectedRoute>
        } /> */}

        {/* ── Fallbacks ──────────────────────────────────────── */}
        <Route path="/" element={<Navigate to="/track" replace />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  )
}

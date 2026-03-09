import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext'

// Public
import VendorBookingPage from './pages/public/VendorBookingPage'
import TrackBookingPage  from './pages/public/TrackBookingPage'
import NotFoundPage      from './pages/public/NotFoundPage'

// Vendor
import VendorLoginPage        from './pages/vendor/VendorLoginPage'
import VendorRegisterPage     from './pages/vendor/VendorRegisterPage'
import VendorDashboardLayout  from './pages/vendor/VendorDashboardLayout'
import DashboardPage          from './pages/vendor/DashboardPage'
import BookingsPage           from './pages/vendor/BookingsPage'
import ServicesPage           from './pages/vendor/ServicesPage'
import ProfilePage            from './pages/vendor/ProfilePage'
import QRCodePage             from './pages/vendor/QRCodePage'

// Admin
import AdminLoginPage       from './pages/admin/AdminLoginPage'
import AdminDashboardLayout from './pages/admin/AdminDashboardLayout'
import AdminOverviewPage    from './pages/admin/AdminOverviewPage'
import VendorsPage          from './pages/admin/VendorsPage'
import PendingVendorsPage   from './pages/admin/PendingVendorsPage'
import VendorDetailPage     from './pages/admin/VendorDetailPage'

// Protected route wrapper
function ProtectedRoute({ children, role }) {
  const { isAuthenticated, isVendor, isAdmin } = useAuth()
  if (!isAuthenticated) return <Navigate to="/vendor/login" replace />
  if (role === 'VENDOR' && !isVendor) return <Navigate to="/vendor/login" replace />
  if (role === 'ADMIN'  && !isAdmin)  return <Navigate to="/admin/login"  replace />
  return children
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* ── Public ────────────────────────────────────────── */}
        <Route path="/book/:slug" element={<VendorBookingPage />} />
        <Route path="/track"      element={<TrackBookingPage />} />

        {/* ── Vendor Auth ───────────────────────────────────── */}
        <Route path="/vendor/login"    element={<VendorLoginPage />} />
        <Route path="/vendor/register" element={<VendorRegisterPage />} />

        {/* ── Vendor Dashboard (protected) ──────────────────── */}
        <Route
          path="/vendor"
          element={
            <ProtectedRoute role="VENDOR">
              <VendorDashboardLayout />
            </ProtectedRoute>
          }
        >
          <Route index                  element={<Navigate to="/vendor/dashboard" replace />} />
          <Route path="dashboard"       element={<DashboardPage />} />
          <Route path="bookings"        element={<BookingsPage />} />
          <Route path="services"        element={<ServicesPage />} />
          <Route path="profile"         element={<ProfilePage />} />
          <Route path="qr-code"         element={<QRCodePage />} />
        </Route>

        {/* ── Admin Auth ────────────────────────────────────── */}
        <Route path="/admin/login" element={<AdminLoginPage />} />

        {/* ── Admin Dashboard (protected) ───────────────────── */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute role="ADMIN">
              <AdminDashboardLayout />
            </ProtectedRoute>
          }
        >
          <Route index                      element={<Navigate to="/admin/dashboard" replace />} />
          <Route path="dashboard"           element={<AdminOverviewPage />} />
          <Route path="vendors"             element={<VendorsPage />} />
          <Route path="vendors/pending"     element={<PendingVendorsPage />} />
          <Route path="vendors/:id"         element={<VendorDetailPage />} />
        </Route>

        {/* ── Fallbacks ─────────────────────────────────────── */}
        <Route path="/" element={<Navigate to="/track" replace />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  )
}

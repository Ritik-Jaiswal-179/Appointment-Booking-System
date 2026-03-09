import api from './axiosInstance'

// ── Auth ──────────────────────────────────────────────────────────────────────

export const vendorLogin = async (payload) => {
  const res = await api.post('/auth/vendor/login', payload)
  return res.data.data
}

export const vendorRegister = async (payload) => {
  const res = await api.post('/auth/vendor/register', payload)
  return res.data.data
}

// ── Profile ───────────────────────────────────────────────────────────────────

export const getVendorProfile = async () => {
  const res = await api.get('/vendor/profile')
  return res.data.data
}

export const updateVendorProfile = async (payload) => {
  const res = await api.put('/vendor/profile', payload)
  return res.data.data
}

export const updateWorkingHours = async (payload) => {
  const res = await api.put('/vendor/working-hours', payload)
  return res.data.data
}

export const getBlackoutDates = async () => {
  const res = await api.get('/vendor/blackout-dates')
  return res.data.data
}

export const addBlackoutDate = async (payload) => {
  const res = await api.post('/vendor/blackout-dates', payload)
  return res.data.data
}

export const deleteBlackoutDate = async (id) => {
  const res = await api.delete(`/vendor/blackout-dates/${id}`)
  return res.data.data
}

// ── Services ──────────────────────────────────────────────────────────────────

export const getVendorServices = async () => {
  const res = await api.get('/vendor/services')
  return res.data.data
}

export const createService = async (payload) => {
  const res = await api.post('/vendor/services', payload)
  return res.data.data
}

export const updateService = async (id, payload) => {
  const res = await api.put(`/vendor/services/${id}`, payload)
  return res.data.data
}

export const deleteService = async (id) => {
  const res = await api.delete(`/vendor/services/${id}`)
  return res.data.data
}

export const reactivateService = async (id) => {
  const res = await api.post(`/vendor/services/${id}/reactivate`)
  return res.data.data
}

// ── Bookings ──────────────────────────────────────────────────────────────────

export const getVendorBookings = async (params = {}) => {
  const res = await api.get('/vendor/bookings', { params })
  return res.data.data
}

export const getTodaysBookings = async () => {
  const res = await api.get('/vendor/bookings/today')
  return res.data.data
}

export const getBookingById = async (id) => {
  const res = await api.get(`/vendor/bookings/${id}`)
  return res.data.data
}

export const updateBookingStatus = async (id, payload) => {
  const res = await api.patch(`/vendor/bookings/${id}/status`, payload)
  return res.data.data
}

export const markCompleted = async (id) => {
  const res = await api.patch(`/vendor/bookings/${id}/complete`)
  return res.data.data
}

export const markNoShow = async (id) => {
  const res = await api.patch(`/vendor/bookings/${id}/no-show`)
  return res.data.data
}

export const vendorCancelBooking = async (id, reason) => {
  const res = await api.patch(`/vendor/bookings/${id}/cancel`, null, {
    params: { reason },
  })
  return res.data.data
}

// ── Dashboard ─────────────────────────────────────────────────────────────────

export const getDashboard = async (params = {}) => {
  const res = await api.get('/vendor/dashboard', { params })
  return res.data.data
}

export const getTodaySummary = async () => {
  const res = await api.get('/vendor/dashboard/today')
  return res.data.data
}

export const getPeriodStats = async (params = {}) => {
  const res = await api.get('/vendor/dashboard/stats', { params })
  return res.data.data
}

export const getTopServices = async (params = {}) => {
  const res = await api.get('/vendor/dashboard/top-services', { params })
  return res.data.data
}

import api from './axiosInstance'

// ── Vendor public page ────────────────────────────────────────────────────────

export const getVendorBySlug = async (slug) => {
  const res = await api.get(`/public/vendors/${slug}`)
  return res.data.data
}

export const getVendorServices = async (slug) => {
  const res = await api.get(`/public/vendors/${slug}/services`)
  return res.data.data
}

export const getAvailableSlots = async (slug, date, serviceIds) => {
  const res = await api.get(`/public/vendors/${slug}/slots`, {
    params: { date, serviceIds: serviceIds.join(',') },
  })
  return res.data.data
}

// ── Booking ───────────────────────────────────────────────────────────────────

export const createBooking = async (slug, payload) => {
  const res = await api.post(`/public/vendors/${slug}/bookings`, payload)
  return res.data.data
}

export const validateBookingRef = async (ref) => {
  const res = await api.get('/public/bookings/validate', { params: { ref } })
  return res.data.data
}

export const trackBooking = async (ref, phone) => {
  const res = await api.get('/public/bookings/track', { params: { ref, phone } })
  return res.data.data
}

export const cancelBooking = async (ref, phone) => {
  const res = await api.post('/public/bookings/cancel', null, { params: { ref, phone } })
  return res.data.data
}

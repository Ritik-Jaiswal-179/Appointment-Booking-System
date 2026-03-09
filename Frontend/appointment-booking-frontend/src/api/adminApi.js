import api from './axiosInstance'

// ── Auth ──────────────────────────────────────────────────────────────────────

export const adminLogin = async (payload) => {
  const res = await api.post('/auth/admin/login', payload)
  return res.data.data
}

// ── Vendor Management ─────────────────────────────────────────────────────────

export const getVendors = async (params = {}) => {
  const res = await api.get('/admin/vendors', { params })
  return res.data.data
}

export const getVendorDetail = async (id) => {
  const res = await api.get(`/admin/vendors/${id}`)
  return res.data.data
}

export const approveVendor = async ({ id, approved, rejectionReason }) => {
  const res = await api.post(`/admin/vendors/${id}/approve`, { approved, rejectionReason })
  return res.data.data
}

export const stopVendor = async (id) => {
  const res = await api.post(`/admin/vendors/${id}/stop`)
  return res.data.data
}

export const startVendor = async (id) => {
  const res = await api.post(`/admin/vendors/${id}/start`)
  return res.data.data
}

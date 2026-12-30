import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:4000/api',
  timeout: 30000,
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('bp_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Recursively normalize MongoDB _id → id
const normalize = (data) => {
  if (Array.isArray(data)) return data.map(normalize)
  if (data && typeof data === 'object') {
    const out = { ...data }
    if (out._id) out.id = out._id
    Object.keys(out).forEach((k) => {
      if (typeof out[k] === 'object') out[k] = normalize(out[k])
    })
    return out
  }
  return data
}

api.interceptors.response.use(
  (res) => normalize(res.data),
  (err) => {
    const errorData = err.response?.data
    if (errorData && typeof errorData === 'object' && errorData.error) {
      return Promise.reject(errorData)
    }
    const message =
      (errorData && typeof errorData === 'object' && errorData.message) ||
      (typeof errorData === 'string' && errorData) ||
      err.message ||
      'Something went wrong. Please try again.'
    return Promise.reject({ error: message, ...(typeof errorData === 'object' ? errorData : {}) })
  }
)

export const propertyApi = {
  getAll:      (params, options = {}) => api.get('/properties', { ...options, params }),
  getFeatured: ()       => api.get('/properties/featured'),
  getStats:    ()       => api.get('/properties/stats'),
  getMine:     ()       => api.get('/properties/mine'),
  getOne:      (id, options = {}) => api.get(`/properties/${id}`, options),
  create:      (data)   => api.post('/properties', data),
  update:      (id, d)  => api.put(`/properties/${id}`, d),
  delete:      (id)     => api.delete(`/properties/${id}`),
}

export const favoriteApi = {
  getAll: ()           => api.get('/favorites'),
  add:    (propertyId) => api.post(`/favorites/${propertyId}`),
  remove: (propertyId) => api.delete(`/favorites/${propertyId}`),
}

export const authApi = {
  login:          (d) => api.post('/auth/login', d),
  register:       (d) => api.post('/auth/register', d),
  googleLogin:    (credential) => api.post('/auth/google', { credential }),
  me:             ()  => api.get('/auth/me'),
  update:         (d) => api.put('/auth/me', d),
  forgotPassword: (email) => api.post('/auth/forgot-password', { email }),
  resetPassword:  (d) => api.post('/auth/reset-password', d), // { token, password }
  verifyEmail:    (token) => api.post('/auth/verify-email', { token }),
  resendVerification: (email) => api.post('/auth/resend-verification', email ? { email } : {}),
  setupAdminMfa:  ()     => api.post('/auth/admin/mfa/setup'),
  enableAdminMfa: (code) => api.post('/auth/admin/mfa/enable', { code }),
  disableAdminMfa:(code) => api.post('/auth/admin/mfa/disable', { code }),
}

export const inquiryApi = {
  create:  (d)  => api.post('/inquiries', d, { timeout: 90000 }),
  getAll:  (p)  => api.get('/inquiries', { params: p }),
  markRead:(id) => api.put(`/inquiries/${id}/read`),
  delete:  (id) => api.delete(`/inquiries/${id}`),
}


export const adminApi = {
  searchUsers: (q) => api.get('/auth/admin/search-users', { params: { q } }),
}

export const uploadApi = {
  images: (files) => {
    const fd = new FormData()
    files.forEach((f) => fd.append('images', f))
    return api.post('/upload', fd, { headers: { 'Content-Type': 'multipart/form-data' } })
  },
}

export const analyticsApi = {
  getOverview: () => api.get('/analytics/overview'),
}

export const aiApi = {
  chat: (message) => api.post('/ai/chat', { message }),
}

export default api

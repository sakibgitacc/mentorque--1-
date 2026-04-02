import api from './api'

// ── AUTH ──────────────────────────────────────────────
export const authApi = {
  login: (email, password, role) =>
    api.post('/api/auth/login', { email, password, role }).then(r => r.data),
  logout: () => api.post('/api/auth/logout').then(r => r.data),
  getMe: () => api.get('/api/auth/me').then(r => r.data),
}

// ── AVAILABILITY ──────────────────────────────────────
export const availabilityApi = {
  addSlots: (slots) => api.post('/api/availability', { slots }).then(r => r.data),
  getMySlots: () => api.get('/api/availability/my').then(r => r.data),
  deleteSlot: (id) => api.delete(`/api/availability/${id}`).then(r => r.data),
  getOverlap: (userId, mentorId) =>
    api.get('/api/availability/overlap', { params: { userId, mentorId } }).then(r => r.data),
}

// ── USERS ─────────────────────────────────────────────
export const usersApi = {
  getAllUsers: () => api.get('/api/users').then(r => r.data),
  getAllMentors: () => api.get('/api/users/mentors').then(r => r.data),
  updateMentorMetadata: (id, data) =>
    api.put(`/api/users/mentors/${id}/metadata`, data).then(r => r.data),
  updateProfile: (id, data) =>
    api.put(`/api/users/${id}/profile`, data).then(r => r.data),
}

// ── CALLS ─────────────────────────────────────────────
export const callsApi = {
  bookCall: (data) => api.post('/api/calls/book', data).then(r => r.data),
  getAllCalls: (params) => api.get('/api/calls', { params }).then(r => r.data),
  getMyCalls: () => api.get('/api/calls/my').then(r => r.data),
  updateStatus: (id, status) =>
    api.patch(`/api/calls/${id}/status`, { status }).then(r => r.data),
}

// ── RECOMMENDATIONS ───────────────────────────────────
export const recommendationsApi = {
  get: (userId, callType) =>
    api.get('/api/recommendations', { params: { userId, callType } }).then(r => r.data),
}

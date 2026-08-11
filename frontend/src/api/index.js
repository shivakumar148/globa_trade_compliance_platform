import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  timeout: 15000,
})

// Attach JWT token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Handle 401 globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

export default api

// ===== Auth =====
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  me: () => api.get('/auth/me'),
  logout: () => api.post('/auth/logout'),
  forgotPassword: (email) => api.post('/auth/forgot-password', { email }),
}

// ===== Complaints =====
export const complaintsAPI = {
  create: (data) => api.post('/complaints', data),
  list: (params) => api.get('/complaints', { params }),
  getById: (id) => api.get(`/complaints/${id}`),
  track: (caseNumber) => api.get(`/complaints/track/${caseNumber}`),
  updateStatus: (id, status, notes) => api.patch(`/complaints/${id}/status`, { status, notes }),
  getTimeline: (id) => api.get(`/complaints/${id}/timeline`),
  getDashboardStats: () => api.get('/complaints/dashboard/stats'),
  classifyWithAI: (data) => api.post('/complaints/ai/classify', data),
}

// ===== Documents =====
export const documentsAPI = {
  upload: (complaintId, formData) => api.post(`/documents/upload/${complaintId}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  getByComplaint: (complaintId) => api.get(`/documents/complaint/${complaintId}`),
  verify: (id, status, notes) => api.patch(`/documents/${id}/verify`, { status, notes }),
}

// ===== Messages =====
export const messagesAPI = {
  send: (complaintId, content) => api.post(`/messages/${complaintId}`, { content }),
  getByComplaint: (complaintId) => api.get(`/messages/${complaintId}`),
  getUnreadCount: () => api.get('/messages/unread/count'),
}

// ===== AI =====
export const aiAPI = {
  classify: (data) => api.post('/ai/classify', data),
  riskAnalysis: (data) => api.post('/ai/risk-analysis', data),
  chat: (message) => api.post('/ai/chat', { message }),
  getNotifications: () => api.get('/ai/notifications'),
  markNotificationsRead: () => api.post('/ai/notifications/mark-read'),
}

// ===== Admin =====
export const adminAPI = {
  getUsers: () => api.get('/admin/users'),
  updateUserStatus: (id, status) => api.patch(`/admin/users/${id}/status`, { status }),
  updateUserRole: (id, role) => api.patch(`/admin/users/${id}/role`, { role }),
  getOrganizations: () => api.get('/admin/organizations'),
  verifyOrganization: (id, status) => api.patch(`/admin/organizations/${id}/verify`, { status }),
  getAuditLogs: () => api.get('/admin/audit-logs'),
  getDashboard: () => api.get('/admin/dashboard'),
}

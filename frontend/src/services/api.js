import axios from 'axios'

const API_BASE = '/api'

const api = axios.create({
  baseURL: API_BASE,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Email APIs
export const emailAPI = {
  send: (data) => api.post('/email/send', data),
  sendBulk: (data) => api.post('/email/send-bulk', data),
  getTemplates: () => api.get('/email/templates'),
  saveTemplate: (data) => api.post('/email/templates', data),
  deleteTemplate: (id) => api.delete(`/email/templates/${id}`),
}

// Form Bot APIs
export const formBotAPI = {
  submit: (data) => api.post('/form/submit', data),
  submitBulk: (data) => api.post('/form/submit-bulk', data),
  getFormFields: (url) => api.get('/form/fields', { params: { url } }),
  test: (data) => api.post('/form/test', data),
}

// Log APIs
export const logAPI = {
  getAll: (params) => api.get('/logs', { params }),
  getById: (id) => api.get(`/logs/${id}`),
  clear: () => api.delete('/logs'),
  export: (params) => api.get('/logs/export', { params, responseType: 'blob' }),
}

// Settings APIs
export const settingsAPI = {
  get: () => api.get('/settings'),
  update: (data) => api.put('/settings', data),
}

// CSV APIs
export const csvAPI = {
  upload: (file) => {
    const formData = new FormData()
    formData.append('file', file)
    return api.post('/csv/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
  },
  parse: (data) => api.post('/csv/parse', data),
}

export default api

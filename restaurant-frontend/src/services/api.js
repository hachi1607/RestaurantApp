import axios from 'axios'

const API_URL = 'http://localhost:8000/api'

const api = axios.create({
  baseURL: API_URL,
})

// Automatycznie dodaje token JWT do każdego requestu
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Automatyczne odświeżanie tokena gdy wygaśnie
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config
    if (error.response?.status === 401 && !original._retry) {
      original._retry = true
      try {
        const refresh = localStorage.getItem('refresh_token')
        const res = await axios.post(`${API_URL}/auth/token/refresh/`, { refresh })
        localStorage.setItem('access_token', res.data.access)
        original.headers.Authorization = `Bearer ${res.data.access}`
        return api(original)
      } catch {
        localStorage.removeItem('access_token')
        localStorage.removeItem('refresh_token')
        window.location.href = '/login'
      }
    }
    return Promise.reject(error)
  }
)

// Endpointy menu
export const menuAPI = {
  getAll: () => api.get('/menu/'),
  getOne: (id) => api.get(`/menu/${id}/`),
}

// Endpointy zamówień
export const ordersAPI = {
  create: (data) => api.post('/orders/create/', data),
  getAll: () => api.get('/orders/'),
  updateStatus: (id, status) => api.patch(`/orders/${id}/status/${status}/`),
}

// Endpointy rezerwacji
export const reservationsAPI = {
  create: (data) => api.post('/reservations/create/', data),
  getAll: () => api.get('/reservations/'),
  updateStatus: (id, status) => api.patch(`/reservations/${id}/status/${status}/`),
}

// Endpointy auth
export const authAPI = {
  register: (data) => api.post('/auth/register/', data),
  login: (data) => api.post('/auth/token/', data),
  refresh: (refresh) => api.post('/auth/token/refresh/', { refresh }),
  me: () => api.get('/users/me/'),
}

export default api
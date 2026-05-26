import axios from 'axios'

const baseURL = import.meta.env.VITE_API_URL || '/api'

export const api = axios.create({ baseURL })

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('sqlc_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (r) => r,
  (err) => {
    if (err.response?.status === 401) {
      const path = window.location.pathname
      if (!path.startsWith('/auth/')) {
        localStorage.removeItem('sqlc_token')
        localStorage.removeItem('sqlc_user')
        localStorage.removeItem('sqlc_profile')
      }
    }
    return Promise.reject(err)
  }
)

/**
 * Safely extract a human-readable error message from any Axios error.
 * FastAPI can return `detail` as a string OR as a Pydantic validation array
 * like [{loc, msg, type}, ...]. Both cases are normalised to a plain string.
 */
export function apiError(err, fallback = 'Something went wrong. Please try again.') {
  const detail = err?.response?.data?.detail
  if (!detail) return fallback
  if (typeof detail === 'string') return detail
  if (Array.isArray(detail)) {
    return detail
      .map((e) => (typeof e === 'string' ? e : e?.msg ?? JSON.stringify(e)))
      .join(' · ')
  }
  return fallback
}

export default api

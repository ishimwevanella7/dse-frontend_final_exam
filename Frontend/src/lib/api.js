const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
const TOKEN_KEY = 'parkflow-token'

export function getToken() {
  return localStorage.getItem(TOKEN_KEY)
}

async function request(path, options = {}) {
  const token = getToken()
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers
    }
  })
  const body = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(body.message || 'The server request failed.')
  return body.data
}

export const api = {
  login: async (identifier, password) => {
    const data = await request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: identifier, password })
    })
    localStorage.setItem(TOKEN_KEY, data.token)
    localStorage.setItem('parkflow-user', JSON.stringify(data.user))
    return data.user
  },
  logout: () => {
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem('parkflow-user')
  },
  facilities: () => request('/facilities'),
  slots: (facilityId) => request(`/facilities/${facilityId}/slots`),
  sessions: (search = '') => request(`/sessions${search ? `?search=${encodeURIComponent(search)}` : ''}`),
  registerVehicle: (facilityId, data) =>
    request('/sessions', {
      method: 'POST',
      body: JSON.stringify({
        facilityId,
        slotId: data.slot,
        registrationNumber: data.plate,
        vehicleType: data.type,
        phone: data.phone,
        photoReference: data.photo || null
      })
    }),
  team: () => request('/team'),
  dashboard: () => request('/dashboard'),
  reports: (facilityId, from, to) => {
    const params = new URLSearchParams()
    if (facilityId) params.set('facilityId', facilityId)
    if (from) params.set('from', from)
    if (to) params.set('to', to)
    return request(`/dashboard/reports?${params}`)
  }
}

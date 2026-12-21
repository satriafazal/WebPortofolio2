const AUTH_STORAGE_KEY = 'kelompok2_admin_session'

const EXPECTED_USER = (import.meta.env?.VITE_ADMIN_USERNAME || 'kelompok2').trim().toLowerCase()
const EXPECTED_PASS = (import.meta.env?.VITE_ADMIN_PASSWORD || 'kelompok2crud').trim()

export const adminAuth = {
  isAuthenticated() {
    try {
      if (typeof window === 'undefined' || !window.localStorage) return false
      const raw = window.localStorage.getItem(AUTH_STORAGE_KEY)
      if (!raw) return false
      const parsed = JSON.parse(raw)
      return Boolean(parsed?.authenticated && parsed?.username)
    } catch {
      return false
    }
  },

  getCurrentUser() {
    try {
      if (typeof window === 'undefined' || !window.localStorage) return null
      const raw = window.localStorage.getItem(AUTH_STORAGE_KEY)
      if (!raw) return null
      const parsed = JSON.parse(raw)
      return parsed?.authenticated ? parsed : null
    } catch {
      return null
    }
  },

  login(username, password) {
    const cleanUser = String(username || '').trim().toLowerCase()
    const cleanPass = String(password || '').trim()

    if (!cleanUser || !cleanPass) {
      throw new Error('Username dan kata sandi wajib diisi.')
    }

    if (cleanUser !== EXPECTED_USER || cleanPass !== EXPECTED_PASS) {
      throw new Error('Username atau kata sandi tidak sesuai.')
    }

    const session = {
      authenticated: true,
      username: cleanUser,
      loggedInAt: new Date().toISOString()
    }

    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(session))
    }

    return session
  },

  logout() {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.removeItem(AUTH_STORAGE_KEY)
      }
    } catch {
      // ignore
    }
  }
}

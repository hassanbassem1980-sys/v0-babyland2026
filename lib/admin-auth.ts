"use client"

const ADMIN_PASSWORD = "1980"
const ADMIN_SESSION_KEY = "babyland_admin_session"

export const adminAuth = {
  login: (password: string): boolean => {
    if (password === ADMIN_PASSWORD) {
      const sessionData = {
        isAuthenticated: true,
        loginTime: Date.now(),
        expiresAt: Date.now() + 24 * 60 * 60 * 1000, // 24 hours
      }
      localStorage.setItem(ADMIN_SESSION_KEY, JSON.stringify(sessionData))
      return true
    }
    return false
  },

  logout: (): void => {
    localStorage.removeItem(ADMIN_SESSION_KEY)
  },

  isAuthenticated: (): boolean => {
    try {
      const sessionData = localStorage.getItem(ADMIN_SESSION_KEY)
      if (!sessionData) return false

      const session = JSON.parse(sessionData)
      if (Date.now() > session.expiresAt) {
        localStorage.removeItem(ADMIN_SESSION_KEY)
        return false
      }

      return session.isAuthenticated
    } catch {
      return false
    }
  },

  extendSession: (): void => {
    try {
      const sessionData = localStorage.getItem(ADMIN_SESSION_KEY)
      if (sessionData) {
        const session = JSON.parse(sessionData)
        session.expiresAt = Date.now() + 24 * 60 * 60 * 1000
        localStorage.setItem(ADMIN_SESSION_KEY, JSON.stringify(session))
      }
    } catch {
      // Session extension failed, user will need to login again
    }
  },
}

import { createContext, useContext, useMemo, useState, type ReactNode } from 'react'

interface SellerUser {
  id: number
  email: string
  businessName?: string
  ownerName?: string
  phone?: string
}

interface AuthContextValue {
  isLoggedIn: boolean
  token: string | null
  user: SellerUser | null
  login: (token: string, user: SellerUser) => void
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

const STORAGE_KEY = 'automarket:seller-auth'

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  // Hydrate auth state synchronously from localStorage so refresh doesn't briefly look "logged out"
  const [token, setToken] = useState<string | null>(() => {
    if (typeof window === 'undefined') return null
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (!saved) return null
      const parsed = JSON.parse(saved) as { token?: string }
      return parsed.token ?? null
    } catch {
      return null
    }
  })

  const [user, setUser] = useState<SellerUser | null>(() => {
    if (typeof window === 'undefined') return null
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (!saved) return null
      const parsed = JSON.parse(saved) as { user?: SellerUser }
      return parsed.user ?? null
    } catch {
      return null
    }
  })

  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(() => !!(typeof window !== 'undefined' && (() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (!saved) return false
      const parsed = JSON.parse(saved) as { token?: string; user?: SellerUser }
      return !!(parsed.token && parsed.user)
    } catch {
      return false
    }
  })()))

  const value = useMemo<AuthContextValue>(() => {
    const persist = (nextToken: string | null, nextUser: SellerUser | null) => {
      try {
        if (nextToken && nextUser) {
          localStorage.setItem(STORAGE_KEY, JSON.stringify({ token: nextToken, user: nextUser }))
        } else {
          localStorage.removeItem(STORAGE_KEY)
        }
      } catch {
        // ignore
      }
    }

    const login = (nextToken: string, nextUser: SellerUser) => {
      setIsLoggedIn(true)
      setToken(nextToken)
      setUser(nextUser)
      persist(nextToken, nextUser)
    }

    const logout = () => {
      setIsLoggedIn(false)
      setToken(null)
      setUser(null)
      persist(null, null)
    }

    return { isLoggedIn, token, user, login, logout }
  }, [isLoggedIn, token, user])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return ctx
}


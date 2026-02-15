import { createContext } from 'react'

export interface SellerUser {
  id: number
  email: string
  businessName?: string
  ownerName?: string
  phone?: string
}

export interface AuthContextValue {
  isLoggedIn: boolean
  token: string | null
  user: SellerUser | null
  login: (token: string, user: SellerUser) => void
  logout: () => void
}

export const AuthContext = createContext<AuthContextValue | undefined>(undefined)

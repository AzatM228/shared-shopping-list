import { createContext, useContext } from 'react'

import type { User } from '../types'

export interface AuthContextValue {
  readonly user: User | null
  readonly isAuthenticated: boolean
  readonly login: (email: string) => void
  readonly logout: () => void
}

export const AuthContext = createContext<AuthContextValue | null>(null)

export const useAuth = (): AuthContextValue => {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error('useAuth должен вызываться внутри AuthProvider')
  }

  return context
}

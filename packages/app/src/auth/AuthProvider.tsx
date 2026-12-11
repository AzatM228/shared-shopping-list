import { useCallback, useMemo, useState } from 'react'
import type { ReactNode } from 'react'

import { AuthContext } from './AuthContext'

import type { AuthContextValue } from './AuthContext'
import type { User } from '../types'

export interface AuthProviderProps {
  readonly children: ReactNode
}

const createUserFromEmail = (email: string): User => ({
  id: 'user-1',
  name: email.split('@')[0] || 'Пользователь',
  email
})

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null)

  const login = useCallback((email: string) => {
    setUser(createUserFromEmail(email))
  }, [])

  const logout = useCallback(() => {
    setUser(null)
  }, [])

  const value = useMemo<AuthContextValue>(() => ({
    user,
    isAuthenticated: user !== null,
    login,
    logout
  }), [user, login, logout])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

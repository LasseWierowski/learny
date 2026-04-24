'use client'

import { createContext, useContext } from 'react'

export type AuthUser = { id: string; email: string }

const UserContext = createContext<AuthUser | null>(null)

export function UserProvider({ user, children }: { user: AuthUser; children: React.ReactNode }) {
  return <UserContext.Provider value={user}>{children}</UserContext.Provider>
}

export function useUser(): AuthUser | null {
  return useContext(UserContext)
}

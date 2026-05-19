import { createContext, useContext, useState } from 'react'
import type { ReactNode } from 'react'

export type AdminRole = 'superadmin' | 'admin'

export interface AdminUser {
  name: string
  token: string
  role: AdminRole
  permissions: string[]
}

interface Ctx {
  user: AdminUser | null
  login: (token: string, name: string, role: AdminRole, permissions: string[]) => void
  logout: () => void
  can: (perm: string) => boolean
}

const AdminAuthContext = createContext<Ctx>({
  user: null,
  login: () => {},
  logout: () => {},
  can: () => false,
})

export function useAdminAuth() { return useContext(AdminAuthContext) }

export function AdminAuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AdminUser | null>(() => {
    try { return JSON.parse(localStorage.getItem('adminUser') ?? 'null') } catch { return null }
  })

  function login(token: string, name: string, role: AdminRole, permissions: string[]) {
    const u: AdminUser = { token, name, role, permissions }
    setUser(u)
    localStorage.setItem('adminUser', JSON.stringify(u))
  }

  function logout() {
    setUser(null)
    localStorage.removeItem('adminUser')
  }

  function can(perm: string): boolean {
    if (!user) return false
    if (user.role === 'superadmin') return true
    return (user.permissions ?? []).includes(perm)
  }

  return (
    <AdminAuthContext.Provider value={{ user, login, logout, can }}>
      {children}
    </AdminAuthContext.Provider>
  )
}

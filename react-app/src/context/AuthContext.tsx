import { createContext, useContext, useState, useCallback, useEffect, type ReactNode } from 'react'
import api from '@/utils/api'

export interface Member {
  id: number
  name: string
  email: string
  type: 'general' | 'business'
  phone?: string
  business_name?: string
  avatar?: string | null
}

interface AuthCtx {
  user: Member | null
  token: string | null
  isLoggedIn: boolean
  isLoading: boolean
  login: (email: string, password: string) => Promise<void>
  register: (data: RegisterData) => Promise<void>
  logout: () => void
  updateUser: (user: Member) => void
}

export interface RegisterData {
  name: string
  email: string
  password: string
  type: 'general' | 'business'
  phone?: string
  business_name?: string
}

const LS_TOKEN = 'uttgo_token'
const LS_USER  = 'uttgo_user'

const Ctx = createContext<AuthCtx>({} as AuthCtx)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken]     = useState<string | null>(() => localStorage.getItem(LS_TOKEN))
  const [user, setUser]       = useState<Member | null>(() => {
    try { return JSON.parse(localStorage.getItem(LS_USER) ?? 'null') } catch { return null }
  })
  const [isLoading, setIsLoading] = useState(!!localStorage.getItem(LS_TOKEN))

  // Verify token on mount
  useEffect(() => {
    const t = localStorage.getItem(LS_TOKEN)
    if (!t) { setIsLoading(false); return }
    // ส่งทั้ง Authorization header และ _token query param (กัน Apache strip header)
    api.get('/api/auth/me.php', {
      headers: { Authorization: `Bearer ${t}` },
      params:  { _token: t },
    })
      .then(r => { setUser(r.data); localStorage.setItem(LS_USER, JSON.stringify(r.data)) })
      .catch(() => { /* token หมดอายุหรือ invalid — ลบออก */ logout() })
      .finally(() => setIsLoading(false))
  }, [])

  const saveSession = (t: string, u: Member) => {
    localStorage.setItem(LS_TOKEN, t)
    localStorage.setItem(LS_USER, JSON.stringify(u))
    setToken(t)
    setUser(u)
    // attach to all future api calls
    api.defaults.headers.common['Authorization'] = `Bearer ${t}`
  }

  const login = useCallback(async (email: string, password: string) => {
    const r = await api.post('/api/auth/login.php', { email, password })
    saveSession(r.data.token, r.data.user)
  }, [])

  const register = useCallback(async (data: RegisterData) => {
    const r = await api.post('/api/auth/register.php', data)
    saveSession(r.data.token, r.data.user)
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem(LS_TOKEN)
    localStorage.removeItem(LS_USER)
    delete api.defaults.headers.common['Authorization']
    setToken(null)
    setUser(null)
  }, [])

  const updateUser = useCallback((u: Member) => {
    setUser(u)
    localStorage.setItem(LS_USER, JSON.stringify(u))
  }, [])

  // Restore Authorization header if token exists
  useEffect(() => {
    if (token) api.defaults.headers.common['Authorization'] = `Bearer ${token}`
  }, [token])

  return (
    <Ctx.Provider value={{ user, token, isLoggedIn: !!user, isLoading, login, register, logout, updateUser }}>
      {children}
    </Ctx.Provider>
  )
}

export function useAuth() { return useContext(Ctx) }

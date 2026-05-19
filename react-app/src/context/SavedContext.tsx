import { createContext, useContext, useState, useCallback, useEffect, type ReactNode } from 'react'
import api from '@/utils/api'
import { useAuth } from '@/context/AuthContext'

const LS_TOKEN = 'uttgo_token'

export interface SavedItem {
  id: number
  type: 'listing' | 'blog'
  title: string
  image: string
  slug: string
  cat_name?: string
  amphoe_name?: string
  date_thai?: string
}

interface SavedCtx {
  items: SavedItem[]
  count: number
  isSaved: (id: number, type: SavedItem['type']) => boolean
  toggle: (item: SavedItem) => void
  remove: (id: number, type: SavedItem['type']) => void
  clear: () => void
}

const LS_KEY = 'uttgo_saved'
const lsLoad = (): SavedItem[] => { try { return JSON.parse(localStorage.getItem(LS_KEY) ?? '[]') } catch { return [] } }
const lsSave = (items: SavedItem[]) => localStorage.setItem(LS_KEY, JSON.stringify(items))

const Ctx = createContext<SavedCtx>({} as SavedCtx)

export function SavedProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<SavedItem[]>([])
  const { isLoggedIn, isLoading: authLoading } = useAuth()

  // โหลดจาก DB เมื่อ login / ล้างเมื่อ logout
  useEffect(() => {
    if (authLoading) return
    if (isLoggedIn) {
      syncFromDb()
    } else {
      setItems([])
      lsSave([])
    }
  }, [isLoggedIn, authLoading])

  function getToken() {
    return localStorage.getItem(LS_TOKEN) ?? ''
  }

  function syncFromDb() {
    const _token = getToken()
    if (!_token) return
    // GET คืนข้อมูลครบ (title, image, slug) จาก JOIN ใน save.php
    api.get('/api/save.php', { params: { _token } }).then(r => {
      const dbItems: SavedItem[] = r.data ?? []
      setItems(dbItems)
      lsSave(dbItems)
    }).catch(() => {
      setItems(lsLoad())
    })
  }

  function postToDb(id: number, type: SavedItem['type']) {
    const _token = getToken()
    if (!_token) return
    api.post('/api/save.php', { id, type, _token }).catch(() => {})
  }

  const isSaved = useCallback(
    (id: number, type: SavedItem['type']) => items.some(i => i.id === id && i.type === type),
    [items]
  )

  const toggle = useCallback((item: SavedItem) => {
    setItems(prev => {
      const exists = prev.some(i => i.id === item.id && i.type === item.type)
      const next = exists
        ? prev.filter(i => !(i.id === item.id && i.type === item.type))
        : [item, ...prev]
      lsSave(next)
      return next
    })
    postToDb(item.id, item.type)
  }, [])

  const remove = useCallback((id: number, type: SavedItem['type']) => {
    setItems(prev => {
      const next = prev.filter(i => !(i.id === id && i.type === type))
      lsSave(next)
      return next
    })
    postToDb(id, type)
  }, [])

  const clear = useCallback(() => {
    const current = lsLoad()
    lsSave([])
    setItems([])
    current.forEach(item => postToDb(item.id, item.type))
  }, [])

  return (
    <Ctx.Provider value={{ items, count: items.length, isSaved, toggle, remove, clear }}>
      {children}
    </Ctx.Provider>
  )
}

export function useSaved() { return useContext(Ctx) }

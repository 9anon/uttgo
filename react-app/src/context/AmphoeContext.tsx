import { createContext, useContext, useState } from 'react'
import type { ReactNode } from 'react'

export interface Amphoe { id: number; name: string }

interface Ctx {
  selectedAmphoe: Amphoe | null
  setSelectedAmphoe: (a: Amphoe | null) => void
}

const AmphoeContext = createContext<Ctx>({ selectedAmphoe: null, setSelectedAmphoe: () => {} })

export function useAmphoe() { return useContext(AmphoeContext) }

export function AmphoeProvider({ children }: { children: ReactNode }) {
  const [selectedAmphoe, setSelectedAmphoe] = useState<Amphoe | null>(() => {
    try { return JSON.parse(localStorage.getItem('selectedAmphoe') ?? 'null') } catch { return null }
  })

  function set(a: Amphoe | null) {
    setSelectedAmphoe(a)
    if (a) localStorage.setItem('selectedAmphoe', JSON.stringify(a))
    else localStorage.removeItem('selectedAmphoe')
  }

  return <AmphoeContext.Provider value={{ selectedAmphoe, setSelectedAmphoe: set }}>{children}</AmphoeContext.Provider>
}

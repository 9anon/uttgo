import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '@/utils/api'

interface Suggestion {
  title: string
  type: string
}

interface Props {
  initialValue?: string
  large?: boolean
}

export default function SearchInput({ initialValue = '', large = false }: Props) {
  const [value, setValue] = useState(initialValue)
  const [suggestions, setSuggestions] = useState<Suggestion[]>([])
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setValue(initialValue)
  }, [initialValue])

  useEffect(() => {
    clearTimeout(timer.current)
    if (value.length < 2) { setSuggestions([]); setOpen(false); return }
    timer.current = setTimeout(async () => {
      try {
        const res = await api.get('/get_search_suggestions.php', { params: { keyword: value } })
        setSuggestions(res.data?.slice(0, 8) ?? [])
        setOpen(true)
      } catch { /* ignore */ }
    }, 300)
  }, [value])

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (!containerRef.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  function submit(keyword: string) {
    setOpen(false)
    if (keyword.trim()) navigate(`/search/${encodeURIComponent(keyword.trim())}`)
  }

  const inputClass = large
    ? 'flex-1 min-w-0 text-base px-5 py-3 rounded-l-full border-0 outline-none'
    : 'flex-1 min-w-0 text-sm px-3 py-2 rounded-l-md border-0 outline-none'
  const btnClass = large
    ? 'shrink-0 px-5 py-3 bg-blue-900 text-white rounded-r-full hover:bg-blue-800 font-medium'
    : 'shrink-0 px-3 py-2 bg-blue-900 text-white rounded-r-md hover:bg-blue-800 text-sm'

  return (
    <div ref={containerRef} className="relative w-full max-w-xl">
      <form onSubmit={e => { e.preventDefault(); submit(value) }} className="flex rounded-full border shadow-sm overflow-hidden"
            style={{ borderColor: 'var(--border)', background: 'var(--bg)' }}>
        <input
          type="text"
          value={value}
          onChange={e => setValue(e.target.value)}
          onFocus={() => suggestions.length > 0 && setOpen(true)}
          placeholder="ค้นหาสถานที่ อาหาร ที่พัก..."
          className={inputClass}
          style={{ background: 'var(--bg)', color: 'var(--fg)' }}
        />
        <button type="submit" className={btnClass}>
          <i className="fa fa-search"></i>
        </button>
      </form>

      {open && suggestions.length > 0 && (
        <ul className="absolute top-full left-0 right-0 mt-1 rounded-lg shadow-lg border z-50 overflow-hidden"
            style={{ background: 'var(--card)', borderColor: 'var(--border)' }}>
          {suggestions.map((s, i) => (
            <li key={i}>
              <button
                type="button"
                onClick={() => { setValue(s.title); submit(s.title) }}
                className="w-full text-left px-4 py-2.5 text-sm hover:bg-gray-50  flex items-center gap-3"
              >
                <i className={`fa ${s.type === 'blog' ? 'fa-newspaper-o' : 'fa-map-marker'} text-blue-400 w-4`}></i>
                {s.title}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

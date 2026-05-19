import { useNavigate, useLocation } from 'react-router-dom'
import { useSaved, type SavedItem } from '@/context/SavedContext'
import { useAuth } from '@/context/AuthContext'

interface Props {
  item: SavedItem
  size?: 'sm' | 'md' | 'lg'
  showLabel?: boolean
}

export default function SaveButton({ item, size = 'sm', showLabel = false }: Props) {
  const { isSaved, toggle } = useSaved()
  const { isLoggedIn } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const saved = isSaved(item.id, item.type)

  const iconSize = size === 'lg' ? 'text-base' : size === 'md' ? 'text-sm' : 'text-xs'
  const padding  = size === 'lg' ? 'px-3 py-1.5' : size === 'md' ? 'px-2.5 py-1.5' : 'px-2 py-1'

  function handleClick(e: React.MouseEvent) {
    e.preventDefault()
    e.stopPropagation()
    if (!isLoggedIn) {
      navigate('/login', { state: { from: location.pathname } })
      return
    }
    toggle(item)
  }

  return (
    <button
      onClick={handleClick}
      title={isLoggedIn ? (saved ? 'ลบออกจากรายการบันทึก' : 'บันทึกไว้ดูทีหลัง') : 'เข้าสู่ระบบเพื่อบันทึก'}
      className={`
        inline-flex items-center gap-1.5 rounded-lg border transition-all duration-200 leading-none
        ${padding}
        ${saved
          ? 'border-blue-400 text-blue-600 bg-blue-50 hover:bg-blue-100'
          : 'border-slate-200 text-slate-500 hover:border-blue-400 hover:text-blue-600 hover:bg-blue-50'
        }
      `}
    >
      <i className={`${saved ? 'fas' : 'far'} fa-bookmark ${iconSize} leading-none transition-transform ${saved ? 'scale-110' : ''}`}></i>
      {showLabel && (
        <span className="text-xs leading-none font-medium">
          {!isLoggedIn ? 'บันทึก' : saved ? 'บันทึกแล้ว' : 'บันทึก'}
        </span>
      )}
    </button>
  )
}

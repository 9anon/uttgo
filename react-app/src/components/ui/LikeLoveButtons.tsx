import { useState, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import api from '@/utils/api'
import { useAuth } from '@/context/AuthContext'

interface Props {
  postId: number
  postType?: 'listing' | 'blog'
  initialLove: number
}

const LS_TOKEN = 'uttgo_token'

export default function LikeLoveButtons({ postId, postType = 'listing', initialLove }: Props) {
  const [loves, setLoves]           = useState(initialLove ?? 0)
  const [lovedLocal, setLovedLocal] = useState(false)
  const [anim, setAnim]             = useState(false)
  const { isLoggedIn }              = useAuth()
  const navigate                    = useNavigate()
  const location                    = useLocation()
  const queryClient                 = useQueryClient()

  // Sync with prop when it changes (e.g., after background refetch)
  useEffect(() => {
    setLoves(initialLove ?? 0)
  }, [initialLove])

  // เช็คสถานะจาก DB เมื่อ login
  useEffect(() => {
    if (!isLoggedIn) { setLovedLocal(false); return }
    const _token = localStorage.getItem(LS_TOKEN) ?? ''
    api.get('/api/love.php', { params: { post_id: postId, post_type: postType, _token } })
      .then(r => setLovedLocal(r.data?.loved === true))
      .catch(() => {})
  }, [postId, postType, isLoggedIn])

  async function handleLove() {
    console.log('[Love] clicked, isLoggedIn=', isLoggedIn, 'lovedLocal=', lovedLocal)
    if (!isLoggedIn) {
      navigate('/login', { state: { from: location.pathname } })
      return
    }
    if (lovedLocal) return

    // Optimistic UI
    setLovedLocal(true)
    setLoves(c => c + 1)
    setAnim(true)
    setTimeout(() => setAnim(false), 600)

    try {
      const _token = localStorage.getItem(LS_TOKEN) ?? ''
      console.log('[Love] POST', { postId, postType, hasToken: !!_token })
      const r = await api.post('/api/love.php', { post_id: postId, post_type: postType, _token })
      console.log('[Love] response', r.data)
      
      if (r.data?.newLove !== undefined) {
        setLoves(r.data.newLove)
      }

      // Invalidate relevant React Query caches to trigger immediate background updates
      if (postType === 'blog') {
        queryClient.invalidateQueries({ queryKey: ['blog', postId] })
        queryClient.invalidateQueries({ queryKey: ['blogs'] })
      } else {
        queryClient.invalidateQueries({ queryKey: ['listing'] }) // Invalidates detail query (e.g., ['listing', slug])
        queryClient.invalidateQueries({ queryKey: ['listings'] }) // Invalidates listing list
        queryClient.invalidateQueries({ queryKey: ['popular'] })
        queryClient.invalidateQueries({ queryKey: ['latest'] })
        queryClient.invalidateQueries({ queryKey: ['featured'] })
      }
    } catch (err: any) {
      console.error('[Love] ERROR', err?.response?.status, err?.response?.data)
      setLovedLocal(false)
      setLoves(c => c - 1)
    }
  }

  return (
    <button
      onClick={handleLove}
      disabled={lovedLocal}
      title={!isLoggedIn ? 'เข้าสู่ระบบเพื่อกดหัวใจ' : lovedLocal ? 'ถูกใจแล้ว' : 'กดถูกใจ'}
      className={`
        inline-flex items-center gap-1.5 px-2 py-1 rounded-lg border transition-all duration-200 leading-none
        ${lovedLocal
          ? 'border-red-400 text-red-500 bg-red-50 cursor-default'
          : 'border-slate-200 text-slate-500 hover:border-red-400 hover:text-red-500 hover:bg-red-50'
        }
      `}
    >
      <i className={`${lovedLocal ? 'fas' : 'far'} fa-heart text-xs leading-none transition-transform duration-300 ${anim ? 'scale-150' : 'scale-100'}`}></i>
      <span className="text-xs leading-none tabular-nums">{loves.toLocaleString()}</span>
    </button>
  )
}

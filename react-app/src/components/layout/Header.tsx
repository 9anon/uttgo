import { useState, useRef, useEffect } from 'react'
import { NavLink, Link, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { useAmphoe } from '@/context/AmphoeContext'
import type { Amphoe } from '@/context/AmphoeContext'
import { useSaved } from '@/context/SavedContext'
import { useAuth } from '@/context/AuthContext'
import { useSiteSettings } from '@/hooks/useSiteSettings'
import { defaultSiteSettings } from '@/types/settings'
import api from '@/utils/api'
import SearchInput from '@/components/ui/SearchInput'
import { avatarImageUrl } from '@/utils/imageUrl'

const NAV = [
  { to: '/', label: 'หน้าหลัก', icon: 'fa-home' },
  { to: '/travel', label: 'ที่เที่ยว', icon: 'fa-camera' },
  { to: '/hotel', label: 'ที่พัก', icon: 'fa-bed' },
  { to: '/food', label: 'อาหาร', icon: 'fa-cutlery' },
  { to: '/blogs', label: 'บทความ', icon: 'fa-newspaper-o' },
  { to: '/popular', label: 'ยอดนิยม', icon: 'fa-fire' },
  { to: '/listings', label: 'รายการ', icon: 'fa-list' },
  { to: '/category', label: 'หมวดหมู่', icon: 'fa-th' },
]

export default function Header() {
  const [open, setOpen] = useState(false)
  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const userMenuRef = useRef<HTMLDivElement>(null)
  const { count: savedCount } = useSaved()
  const { selectedAmphoe, setSelectedAmphoe } = useAmphoe()
  const { user, isLoggedIn, logout } = useAuth()
  const { data: siteSettings } = useSiteSettings()
  const settings = siteSettings ?? defaultSiteSettings
  const navigate = useNavigate()

  // Close user menu on outside click
  useEffect(() => {
    function handle(e: MouseEvent) {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) setUserMenuOpen(false)
    }
    document.addEventListener('mousedown', handle)
    return () => document.removeEventListener('mousedown', handle)
  }, [])

  const { data: amphoes = [] } = useQuery<Amphoe[]>({
    queryKey: ['amphoes'],
    queryFn: () => api.get('/api/amphoes.php').then(r => r.data),
    staleTime: Infinity,
  })

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
      isActive
        ? 'bg-blue-900 text-white'
        : 'text-gray-700 hover:bg-gray-100'
    }`

  return (
    <header className="sticky top-0 z-50 shadow-sm" style={{ background: 'var(--card)', borderBottom: '1px solid var(--border)' }}>
      <div className="max-w-7xl mx-auto px-4 flex items-center justify-between h-14">
        {/* Logo */}
        <Link to="/" className="font-bold text-lg text-blue-900 shrink-0 flex items-center gap-1">
          <i className="fa fa-map-marker"></i>
          <span className="hidden sm:inline">{settings.site_name}</span>
        </Link>

        {/* Mobile Search Bar */}
        <div className="lg:hidden flex-1 min-w-0 mx-2 sm:mx-4 max-w-sm">
          <SearchInput />
        </div>

        {/* Desktop nav */}
        <nav className="hidden lg:flex items-center gap-1">
          {NAV.map(n => (
            <NavLink key={n.to} to={n.to} end={n.to === '/'} className={linkClass}>
              {n.label}
            </NavLink>
          ))}
        </nav>

        {/* Right controls */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Amphoe selector */}
          <div className="hidden md:flex items-center gap-1">
            <i className="fa fa-map-pin text-blue-700 text-sm"></i>
            <div className="relative">
              <select
                value={selectedAmphoe?.id ?? ''}
                onChange={e => {
                  const id = Number(e.target.value)
                  if (!id) { setSelectedAmphoe(null); return }
                  const found = amphoes.find(a => a.id === id)
                  if (found) setSelectedAmphoe(found)
                }}
                className="text-sm pl-2 pr-7 py-1.5 rounded-md border appearance-none cursor-pointer outline-none focus:ring-2 focus:ring-blue-500"
                style={{ background: 'var(--bg)', borderColor: 'var(--border)', color: 'var(--fg)' }}
              >
                <option value="">ทุกอำเภอ</option>
                {amphoes.map(a => (
                  <option key={a.id} value={a.id}>{a.name}</option>
                ))}
              </select>
              <i className="fa fa-chevron-down absolute right-2 top-1/2 -translate-y-1/2 text-xs pointer-events-none" style={{ color: 'var(--muted)' }}></i>
            </div>
            {selectedAmphoe && (
              <button
                onClick={() => setSelectedAmphoe(null)}
                className="text-xs px-1.5 py-0.5 rounded bg-blue-100 text-blue-800 hover:bg-red-100 hover:text-red-700 transition-colors"
                title="ล้างตัวกรอง"
              >
                ✕
              </button>
            )}
          </div>

          {/* Saved bookmark */}
          <Link
            to="/saved"
            className="relative p-2 rounded-md hover:bg-gray-100 transition-colors"
            title="รายการบันทึก"
          >
            <i className="fa fa-bookmark text-slate-400 text-lg"></i>
            {savedCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] bg-blue-600 text-white text-[10px] font-bold rounded-full flex items-center justify-center px-1">
                {savedCount > 99 ? '99+' : savedCount}
              </span>
            )}
          </Link>

          {/* User menu */}
          {isLoggedIn ? (
            <div ref={userMenuRef} className="relative">
              <button
                onClick={() => setUserMenuOpen(v => !v)}
                className="flex items-center gap-1.5 px-2 py-1.5 rounded-lg border border-slate-200 hover:border-blue-400 hover:bg-blue-50 transition-colors text-sm"
                title={user?.name}
              >
                {user?.avatar ? (
                  <img
                    src={avatarImageUrl(user.avatar)}
                    alt={user.name}
                    className="w-6 h-6 rounded-full object-cover shrink-0 border border-slate-100"
                  />
                ) : (
                  <div className="w-6 h-6 rounded-full bg-blue-900 text-white flex items-center justify-center text-[10px] font-bold shrink-0">
                    {user?.name?.charAt(0).toUpperCase()}
                  </div>
                )}
                <span className="hidden sm:inline max-w-[80px] truncate text-xs font-medium">{user?.name}</span>
                <i className="fas fa-chevron-down text-[10px]" style={{ color: 'var(--muted)' }}></i>
              </button>

              {userMenuOpen && (
                <div className="absolute right-0 top-full mt-2 w-52 rounded-xl border shadow-lg py-1 z-50"
                     style={{ background: 'var(--card)', borderColor: 'var(--border)' }}>
                  <div className="px-4 py-2.5 border-b" style={{ borderColor: 'var(--border)' }}>
                    <div className="text-xs font-semibold truncate">{user?.name}</div>
                    <div className="text-[11px] truncate" style={{ color: 'var(--muted)' }}>{user?.email}</div>
                    <span className={`inline-flex items-center gap-1 text-[10px] font-semibold px-1.5 py-0.5 rounded mt-1 ${
                      user?.type === 'business' ? 'bg-amber-100 text-amber-700' : 'bg-blue-100 text-blue-700'
                    }`}>
                      <i className={`fas ${user?.type === 'business' ? 'fa-store' : 'fa-user'}`}></i>
                      {user?.type === 'business' ? 'ร้านค้า' : 'ทั่วไป'}
                    </span>
                  </div>
                  <Link to="/profile" onClick={() => setUserMenuOpen(false)}
                    className="flex items-center gap-2.5 px-4 py-2.5 text-sm hover:bg-gray-50 transition-colors">
                    <i className="fas fa-user w-4 text-center text-blue-600"></i> โปรไฟล์
                  </Link>
                  {user?.type === 'business' && (
                    <Link to="/member/listings" onClick={() => setUserMenuOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-sm hover:bg-gray-50 transition-colors">
                      <i className="fas fa-store w-4 text-center text-amber-600"></i> สถานที่ของฉัน
                    </Link>
                  )}
                  <Link to="/advertising" onClick={() => setUserMenuOpen(false)}
                    className="flex items-center gap-2.5 px-4 py-2.5 text-sm hover:bg-gray-50 transition-colors">
                    <i className="fas fa-bullhorn w-4 text-center text-amber-500"></i> แพ็กเกจโฆษณา
                  </Link>
                  <Link to="/saved" onClick={() => setUserMenuOpen(false)}
                    className="flex items-center gap-2.5 px-4 py-2.5 text-sm hover:bg-gray-50 transition-colors">
                    <i className="fas fa-bookmark w-4 text-center text-slate-500"></i> รายการบันทึก
                  </Link>
                  <div className="border-t mt-1" style={{ borderColor: 'var(--border)' }}></div>
                  <button onClick={() => { logout(); setUserMenuOpen(false); navigate('/') }}
                    className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors">
                    <i className="fas fa-sign-out-alt w-4 text-center"></i> ออกจากระบบ
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link to="/login"
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-900 text-white text-xs font-semibold hover:bg-blue-800 transition-colors">
              <i className="fas fa-sign-in-alt"></i> เข้าสู่ระบบ
            </Link>
          )}

          {/* Mobile hamburger */}
          <button
            onClick={() => setOpen(o => !o)}
            className="lg:hidden p-2 rounded-md hover:bg-gray-100"
          >
            <i className={`fa ${open ? 'fa-times' : 'fa-bars'} text-gray-600`}></i>
          </button>
        </div>
      </div>

      {/* Selected amphoe banner */}
      {selectedAmphoe && (
        <div className="text-center text-xs py-1 font-medium" style={{ background: 'var(--primary, #1e3a8a)', color: '#fff' }}>
          <i className="fa fa-filter mr-1"></i>แสดงเฉพาะ: {selectedAmphoe.name}
          <button onClick={() => setSelectedAmphoe(null)} className="ml-3 underline opacity-80 hover:opacity-100">ล้างตัวกรอง</button>
        </div>
      )}

      {/* Mobile menu */}
      {open && (
        <div className="lg:hidden border-t px-4 py-3 space-y-1" style={{ borderColor: 'var(--border)', background: 'var(--card)' }}>
          {/* Mobile amphoe selector */}
          <div className="flex items-center gap-2 mb-3 pb-3 border-b" style={{ borderColor: 'var(--border)' }}>
            <i className="fa fa-map-pin text-blue-700 text-sm"></i>
            <select
              value={selectedAmphoe?.id ?? ''}
              onChange={e => {
                const id = Number(e.target.value)
                if (!id) { setSelectedAmphoe(null); return }
                const found = amphoes.find(a => a.id === id)
                if (found) { setSelectedAmphoe(found); setOpen(false) }
              }}
              className="flex-1 text-sm px-2 py-2 rounded-md border outline-none"
              style={{ background: 'var(--bg)', borderColor: 'var(--border)', color: 'var(--fg)' }}
            >
              <option value="">ทุกอำเภอ</option>
              {amphoes.map(a => (
                <option key={a.id} value={a.id}>{a.name}</option>
              ))}
            </select>
          </div>

          {NAV.map(n => (
            <NavLink
              key={n.to}
              to={n.to}
              end={n.to === '/'}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium ${
                  isActive ? 'bg-blue-900 text-white' : 'text-gray-700 hover:bg-gray-100'
                }`
              }
            >
              <i className={`fa ${n.icon} w-4`}></i>
              {n.label}
            </NavLink>
          ))}

          <div className="border-t pt-3 mt-1" style={{ borderColor: 'var(--border)' }}>
            {isLoggedIn ? (
              <>
                <Link to="/profile" onClick={() => setOpen(false)}
                  className="flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-100">
                  <i className="fas fa-user w-4 text-center text-blue-600"></i> โปรไฟล์ ({user?.name})
                </Link>
                {user?.type === 'business' && (
                  <Link to="/member/listings" onClick={() => setOpen(false)}
                    className="flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-100">
                    <i className="fas fa-store w-4 text-center text-amber-600"></i> สถานที่ของฉัน
                  </Link>
                )}
                <Link to="/advertising" onClick={() => setOpen(false)}
                  className="flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-100">
                  <i className="fas fa-bullhorn w-4 text-center text-amber-500"></i> แพ็กเกจโฆษณา
                </Link>
                <button onClick={() => { logout(); setOpen(false); navigate('/') }}
                  className="w-full flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium text-red-600 hover:bg-red-50">
                  <i className="fas fa-sign-out-alt w-4 text-center"></i> ออกจากระบบ
                </button>
              </>
            ) : (
              <div className="flex gap-2 px-1">
                <Link to="/login" onClick={() => setOpen(false)}
                  className="flex-1 text-center py-2 rounded-lg bg-blue-900 text-white text-sm font-semibold hover:bg-blue-800 transition-colors">
                  เข้าสู่ระบบ
                </Link>
                <Link to="/register" onClick={() => setOpen(false)}
                  className="flex-1 text-center py-2 rounded-lg border border-blue-900 text-blue-900 text-sm font-semibold hover:bg-blue-50 transition-colors">
                  สมัครสมาชิก
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  )
}

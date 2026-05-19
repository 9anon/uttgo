import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAdminAuth } from './AdminAuthContext'

const NAV = [
  { to: '/admin/dashboard',   icon: 'fa-solid fa-gauge-high',    label: 'Dashboard',            perm: 'dashboard' },
  { to: '/admin/listings',    icon: 'fa-solid fa-list-ul',       label: 'สถานที่ / Listings',   perm: 'listings' },
  { to: '/admin/blogs',       icon: 'fa-solid fa-newspaper',     label: 'บทความ / Blogs',       perm: 'blogs' },
  { to: '/admin/categories',  icon: 'fa-solid fa-layer-group',   label: 'หมวดหมู่',             perm: 'categories' },
  { to: '/admin/amphoes',     icon: 'fa-solid fa-location-dot',  label: 'อำเภอ',                perm: 'amphoes' },
  { to: '/admin/members',     icon: 'fa-solid fa-users',         label: 'จัดการสมาชิก',        perm: 'members' },
  { to: '/admin/ad-packages', icon: 'fa-solid fa-rectangle-ad', label: 'แพ็กเกจโฆษณา',       perm: 'ad-packages' },
  { to: '/admin/accounts',    icon: 'fa-solid fa-user-shield',   label: 'จัดการแอดมิน',        perm: 'accounts' },
  { to: '/admin/settings',    icon: 'fa-solid fa-gears',         label: 'ตั้งค่า',              perm: 'settings' },
]

export default function AdminLayout() {
  const { user, logout, can } = useAdminAuth()
  const navigate = useNavigate()
  const [sideOpen, setSideOpen] = useState(false)

  function handleLogout() {
    logout()
    navigate('/admin/login')
  }

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors ${
      isActive
        ? 'bg-blue-600 text-white'
        : 'text-slate-300 hover:bg-slate-700 hover:text-white'
    }`

  const isSuperAdmin = user?.role === 'superadmin'
  const visibleNav = NAV.filter(n => can(n.perm))

  const Sidebar = () => (
    <aside className="w-60 shrink-0 bg-slate-900 flex flex-col h-full">
      <div className="px-4 py-5 border-b border-slate-700">
        <p className="font-bold text-white text-base">
          <i className="fa fa-shield mr-2 text-blue-400"></i>Admin Panel
        </p>
        <div className="flex items-center gap-2 mt-1">
          <p className="text-xs text-slate-400 truncate">{user?.name}</p>
          {isSuperAdmin ? (
            <span className="shrink-0 text-[10px] font-bold px-1.5 py-0.5 rounded bg-yellow-500/20 text-yellow-400 border border-yellow-500/30">
              SuperAdmin
            </span>
          ) : (
            <span className="shrink-0 text-[10px] font-bold px-1.5 py-0.5 rounded bg-blue-500/20 text-blue-400 border border-blue-500/30">
              Admin
            </span>
          )}
        </div>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {visibleNav.map(n => (
          <NavLink key={n.to} to={n.to} className={linkClass} onClick={() => setSideOpen(false)}>
            <i className={`${n.icon} w-4 text-center`}></i>
            {n.label}
          </NavLink>
        ))}
      </nav>

      <div className="px-3 py-4 border-t border-slate-700 space-y-1">
        <a href="/" target="_blank" rel="noreferrer"
           className="flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm text-slate-300 hover:bg-slate-700 hover:text-white transition-colors">
          <i className="fa fa-external-link w-4 text-center"></i>ดูหน้าเว็บ
        </a>
        <button onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm text-red-400 hover:bg-red-900/30 hover:text-red-300 transition-colors">
          <i className="fa fa-sign-out w-4 text-center"></i>ออกจากระบบ
        </button>
      </div>
    </aside>
  )

  return (
    <div className="flex h-screen bg-slate-100 overflow-hidden">
      <div className="hidden lg:flex flex-col h-full">
        <Sidebar />
      </div>

      {sideOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="flex flex-col h-full">
            <Sidebar />
          </div>
          <div className="flex-1 bg-black/50" onClick={() => setSideOpen(false)} />
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="shrink-0 h-14 bg-white border-b border-slate-200 flex items-center px-4 gap-3 shadow-sm">
          <button className="lg:hidden p-2 rounded-md hover:bg-slate-100"
                  onClick={() => setSideOpen(o => !o)}>
            <i className="fa fa-bars text-slate-600"></i>
          </button>
          <span className="text-sm font-medium text-slate-700">UTTGO Admin</span>
          <div className="ml-auto flex items-center gap-2">
            <span className="hidden sm:inline text-xs text-slate-400">{user?.name}</span>
            {isSuperAdmin && (
              <span className="hidden sm:inline text-[10px] font-bold px-1.5 py-0.5 rounded bg-yellow-50 text-yellow-600 border border-yellow-200">
                SuperAdmin
              </span>
            )}
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

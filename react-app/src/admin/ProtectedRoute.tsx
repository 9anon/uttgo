import { Navigate } from 'react-router-dom'
import { useAdminAuth } from './AdminAuthContext'
import type { ReactNode } from 'react'

interface Props {
  children: ReactNode
  perm?: string
}

export default function ProtectedRoute({ children, perm }: Props) {
  const { user, can } = useAdminAuth()
  if (!user) return <Navigate to="/admin/login" replace />
  if (perm && !can(perm)) {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-4 text-slate-400">
        <i className="fa-solid fa-lock text-5xl text-slate-300"></i>
        <p className="text-base font-semibold text-slate-600">ไม่มีสิทธิ์เข้าถึงหน้านี้</p>
        <p className="text-sm">กรุณาติดต่อ SuperAdmin เพื่อขอสิทธิ์</p>
      </div>
    )
  }
  return <>{children}</>
}

import { Link } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'

export default function NotFoundPage() {
  return (
    <>
      <Helmet><title>404 — UTTGO</title></Helmet>
      <div className="max-w-xl mx-auto px-4 py-24 text-center">
        <p className="text-7xl font-bold text-blue-900  mb-4">404</p>
        <h1 className="text-2xl font-bold mb-3">ไม่พบหน้าที่ต้องการ</h1>
        <p className="mb-8" style={{ color: 'var(--muted)' }}>หน้าที่คุณกำลังมองหาอาจถูกลบหรือย้ายไปแล้ว</p>
        <Link to="/" className="px-6 py-2.5 bg-blue-900 text-white rounded-full hover:bg-blue-800 transition-colors inline-flex items-center gap-2">
          <i className="fa fa-home"></i> กลับหน้าหลัก
        </Link>
      </div>
    </>
  )
}

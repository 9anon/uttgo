import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import api from '@/utils/api'
import type { Category } from '@/types/category'
import Spinner from '@/components/ui/Spinner'

export default function CategoryPage() {
  const { data: cats, isLoading } = useQuery<Category[]>({
    queryKey: ['categories'],
    queryFn: () => api.get('/api/categories.php').then(r => r.data),
  })

  return (
    <>
      <Helmet><title>หมวดหมู่ — UTTGO</title></Helmet>
      <div className="max-w-7xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold mb-6"><i className="fa fa-th mr-2 text-blue-900 "></i>หมวดหมู่ทั้งหมด</h1>
        {isLoading && <Spinner />}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {cats?.map(c => (
            <Link key={c.id} to={`/category/${c.slug}`}
                  className="flex flex-col items-center gap-2 p-5 rounded-xl border hover:shadow-md transition-shadow text-center group"
                  style={{ background: 'var(--card)', borderColor: 'var(--border)' }}>
              <div className="w-12 h-12 rounded-full flex items-center justify-center text-white text-xl"
                   style={{ backgroundColor: c.bgcolor || '#0C356A' }}>
                <i className={`fa ${c.icon || 'fa-tag'}`}></i>
              </div>
              <span className="font-medium text-sm group-hover:text-blue-700  transition-colors">{c.name}</span>
              <span className="text-xs" style={{ color: 'var(--muted)' }}>{c.count} รายการ</span>
            </Link>
          ))}
        </div>
      </div>
    </>
  )
}

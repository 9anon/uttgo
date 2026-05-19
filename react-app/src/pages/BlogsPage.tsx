import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Helmet } from 'react-helmet-async'
import api from '@/utils/api'
import type { PaginatedResponse } from '@/types/api'
import type { Blog } from '@/types/blog'
import BlogCard from '@/components/ui/BlogCard'
import LoadMoreButton from '@/components/ui/LoadMoreButton'
import EmptyState from '@/components/ui/EmptyState'
import { usePaginatedItems } from '@/hooks/usePaginatedItems'
import { BlogCardSkeleton } from '@/components/ui/Skeleton'

interface BlogCategory { id: number; name: string; slug: string; count: number }

export default function BlogsPage() {
  const [page, setPage] = useState(1)
  const [catId, setCatId] = useState<number | null>(null)
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')

  const { data: categories = [] } = useQuery<BlogCategory[]>({
    queryKey: ['blog-categories'],
    queryFn: () => api.get('/api/blog_categories.php').then(r => r.data),
    staleTime: Infinity,
  })

  const { data, isLoading, isFetching } = useQuery<PaginatedResponse<Blog>>({
    queryKey: ['blogs', page, catId],
    queryFn: () => api.get('/api/blogs.php', { params: { page, limit: 12, cat_id: catId || undefined } }).then(r => r.data),
  })

  const allItems = usePaginatedItems(data, page, currentPage => ['blogs', currentPage, catId])

  function selectCat(id: number | null) {
    setCatId(id)
    setPage(1)
  }

  return (
    <>
      <Helmet>
        <title>บทความ — UTTGO</title>
        <meta name="description" content="รวมบทความท่องเที่ยว แนะนำสถานที่ท่องเที่ยว ร้านอาหาร และที่พักในจังหวัดอุตรดิตถ์ เรื่องราวน่าสนใจจากคนท้องถิ่น" />
        <meta property="og:title" content="บทความท่องเที่ยวอุตรดิตถ์ — UTTGO" />
        <meta property="og:description" content="รวมบทความท่องเที่ยว แนะนำสถานที่ ร้านอาหาร และที่พักในจังหวัดอุตรดิตถ์" />
        <meta property="og:image" content="https://www.uttgo.com/img/hero-bg.jpg" />
        <meta property="og:type" content="website" />
        <link rel="canonical" href="https://www.uttgo.com/blogs" />
      </Helmet>
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-2xl font-bold"><i className="fa fa-newspaper-o mr-2 text-blue-900 "></i>บทความ</h1>
          <div className="flex gap-2">
            <button onClick={() => setViewMode('grid')}
                    className={`p-2 rounded-md transition-colors ${viewMode === 'grid' ? 'bg-blue-900 text-white' : 'border hover:bg-gray-50 '}`}
                    style={viewMode !== 'grid' ? { borderColor: 'var(--border)', color: 'var(--muted)' } : {}}>
              <i className="fa fa-th-large"></i>
            </button>
            <button onClick={() => setViewMode('list')}
                    className={`p-2 rounded-md transition-colors ${viewMode === 'list' ? 'bg-blue-900 text-white' : 'border hover:bg-gray-50 '}`}
                    style={viewMode !== 'list' ? { borderColor: 'var(--border)', color: 'var(--muted)' } : {}}>
              <i className="fa fa-list"></i>
            </button>
          </div>
        </div>

        {/* Category filter tabs */}
        {categories.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-6">
            <button
              onClick={() => selectCat(null)}
              className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
                catId === null
                  ? 'bg-blue-900 text-white '
                  : 'border hover:bg-gray-50 '
              }`}
              style={catId !== null ? { borderColor: 'var(--border)', color: 'var(--muted)' } : {}}
            >
              ทั้งหมด
            </button>
            {categories.map(cat => (
              <button
                key={cat.id}
                onClick={() => selectCat(cat.id)}
                className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
                  catId === cat.id
                    ? 'bg-blue-900 text-white '
                    : 'border hover:bg-gray-50 '
                }`}
                style={catId !== cat.id ? { borderColor: 'var(--border)', color: 'var(--muted)' } : {}}
              >
                {cat.name}
                <span className="ml-1.5 text-[10px] opacity-70">({cat.count})</span>
              </button>
            ))}
          </div>
        )}

        {isLoading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
            {[1, 2, 3, 4, 5, 6].map((i) => <BlogCardSkeleton key={i} />)}
          </div>
        )}
        {!isLoading && !allItems.length && <EmptyState message="ยังไม่มีบทความ" />}
        <div className={viewMode === 'grid' ? 'grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5' : 'flex flex-col gap-4'}>
          {allItems.map(b => <BlogCard key={b.id} blog={b} viewMode={viewMode} />)}
        </div>
        {data && <LoadMoreButton hasMore={data.has_more} isLoading={isFetching} onLoad={() => setPage(p => p + 1)} />}
      </div>
    </>
  )
}

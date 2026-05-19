import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Helmet } from 'react-helmet-async'
import api from '@/utils/api'
import type { Listing } from '@/types/listing'
import PostCard from '@/components/ui/PostCard'
import Spinner from '@/components/ui/Spinner'
import EmptyState from '@/components/ui/EmptyState'
import LoadMoreButton from '@/components/ui/LoadMoreButton'
import { usePaginatedItems } from '@/hooks/usePaginatedItems'

interface CategoryData {
  category: { id: number; name: string; slug: string; bgcolor: string; icon: string }
  items: Listing[]
  total: number
  page: number
  has_more: boolean
}

export default function CategoryDetailPage() {
  const { cat_slug } = useParams()
  const [page, setPage] = useState(1)

  useEffect(() => { setPage(1) }, [cat_slug])

  const { data, isLoading, isFetching } = useQuery<CategoryData>({
    queryKey: ['category', cat_slug, page],
    queryFn: () => api.get('/api/category.php', { params: { slug: cat_slug, page, limit: 12 } }).then(r => r.data),
    enabled: !!cat_slug,
  })
  const allItems = usePaginatedItems(data, page, currentPage => ['category', cat_slug, currentPage])

  const cat = data?.category

  return (
    <>
      <Helmet>
        <title>{cat?.name ?? cat_slug} — UTTGO</title>
        <meta name="description" content={`รวม${cat?.name ?? cat_slug}ในจังหวัดอุตรดิตถ์ ค้นพบสถานที่ที่คุณสนใจพร้อมข้อมูลครบถ้วนที่ UTTGO`} />
        <meta property="og:title" content={`${cat?.name ?? cat_slug} ในอุตรดิตถ์ — UTTGO`} />
        <meta property="og:description" content={`รวม${cat?.name ?? cat_slug}ในจังหวัดอุตรดิตถ์ ค้นพบสถานที่ที่คุณสนใจพร้อมข้อมูลครบถ้วน`} />
        <meta property="og:image" content="https://www.uttgo.com/img/hero-bg.jpg" />
        <meta property="og:type" content="website" />
        <link rel="canonical" href={`https://www.uttgo.com/category/${cat_slug}`} />
      </Helmet>
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex items-center gap-3 mb-6">
          {cat && (
            <div className="w-10 h-10 rounded-full flex items-center justify-center text-white"
                 style={{ backgroundColor: cat.bgcolor || '#0C356A' }}>
              <i className={`fa ${cat.icon || 'fa-tag'}`}></i>
            </div>
          )}
          <h1 className="text-2xl font-bold">{cat?.name ?? cat_slug}</h1>
          {data && <span className="text-sm ml-2" style={{ color: 'var(--muted)' }}>({data.total} รายการ)</span>}
        </div>
        {isLoading && <Spinner />}
        {!isLoading && !allItems.length && <EmptyState />}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          {allItems.map(l => <PostCard key={l.id} listing={l} />)}
        </div>
        {data && <LoadMoreButton hasMore={data.has_more} isLoading={isFetching} onLoad={() => setPage(p => p + 1)} />}
      </div>
    </>
  )
}

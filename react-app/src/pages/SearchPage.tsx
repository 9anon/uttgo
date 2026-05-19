import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Helmet } from 'react-helmet-async'
import api from '@/utils/api'
import type { PaginatedResponse } from '@/types/api'
import type { Listing } from '@/types/listing'
import PostCard from '@/components/ui/PostCard'
import SearchInput from '@/components/ui/SearchInput'
import Spinner from '@/components/ui/Spinner'
import EmptyState from '@/components/ui/EmptyState'
import LoadMoreButton from '@/components/ui/LoadMoreButton'
import { usePaginatedItems } from '@/hooks/usePaginatedItems'

export default function SearchPage() {
  const { keyword = '' } = useParams()
  const [page, setPage] = useState(1)

  useEffect(() => { setPage(1) }, [keyword])

  const { data, isLoading, isFetching } = useQuery<PaginatedResponse<Listing>>({
    queryKey: ['search', keyword, page],
    queryFn: () => api.get('/api/search.php', { params: { q: keyword, page, limit: 12 } }).then(r => r.data),
    enabled: !!keyword,
  })
  const allItems = usePaginatedItems(data, page, currentPage => ['search', keyword, currentPage])

  return (
    <>
      <Helmet>
        <title>{keyword ? `ค้นหา: ${keyword} — UTTGO` : 'ค้นหา — UTTGO'}</title>
        <meta name="description" content={keyword ? `ผลการค้นหา "${keyword}" สถานที่ท่องเที่ยว ร้านอาหาร ที่พัก และบทความในจังหวัดอุตรดิตถ์` : 'ค้นหาสถานที่ท่องเที่ยว ร้านอาหาร ที่พัก และบทความในจังหวัดอุตรดิตถ์'} />
        <meta property="og:title" content={keyword ? `ค้นหา: ${keyword} — UTTGO` : 'ค้นหา — UTTGO'} />
        <meta property="og:description" content={keyword ? `ผลการค้นหา "${keyword}" ใน UTTGO คู่มือท่องเที่ยวอุตรดิตถ์` : 'ค้นหาสถานที่น่าสนใจในจังหวัดอุตรดิตถ์'} />
        <meta property="og:image" content="https://www.uttgo.com/img/hero-bg.jpg" />
        <meta name="robots" content="noindex, follow" />
      </Helmet>
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex justify-center mb-8">
          <SearchInput initialValue={keyword} />
        </div>
        {keyword && (
          <p className="text-sm mb-6" style={{ color: 'var(--muted)' }}>
            ผลการค้นหา "<strong style={{ color: 'var(--fg)' }}>{keyword}</strong>"
            {data && ` — พบ ${data.total.toLocaleString()} รายการ`}
          </p>
        )}
        {isLoading && page === 1 && <Spinner />}
        {!isLoading && !allItems.length && keyword && <EmptyState message={`ไม่พบผลการค้นหา "${keyword}"`} />}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          {allItems.map(l => <PostCard key={l.id} listing={l} />)}
        </div>
        {data && (
          <LoadMoreButton hasMore={data.has_more} isLoading={isFetching} onLoad={() => setPage(p => p + 1)} />
        )}
      </div>
    </>
  )
}

import { useState, useEffect } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Helmet } from 'react-helmet-async'
import api from '@/utils/api'
import { useAmphoe } from '@/context/AmphoeContext'
import type { Listing } from '@/types/listing'
import PostCard from '@/components/ui/PostCard'
import LoadMoreButton from '@/components/ui/LoadMoreButton'
import EmptyState from '@/components/ui/EmptyState'
import { usePaginatedItems } from '@/hooks/usePaginatedItems'
import { CardSkeleton } from '@/components/ui/Skeleton'

export default function ListingsPage() {
  const { selectedAmphoe } = useAmphoe()
  const amphoeId = selectedAmphoe?.id ?? 0
  const [page, setPage] = useState(1)

  useEffect(() => { setPage(1) }, [amphoeId])

  const params: Record<string, number> = { page, limit: 12 }
  if (amphoeId) params.amphoe_id = amphoeId

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ['listings', amphoeId, page],
    queryFn: () => api.get('/api/listings.php', { params }).then(r => r.data),
  })
  const allItems = usePaginatedItems<Listing>(data, page, currentPage => ['listings', amphoeId, currentPage])

  return (
    <>
      <Helmet>
        <title>สถานที่ท่องเที่ยวทั้งหมด — UTTGO</title>
        <meta name="description" content="รวมสถานที่ท่องเที่ยว ร้านอาหาร ที่พัก และสถานที่น่าสนใจทุกแห่งในจังหวัดอุตรดิตถ์ ครบจบในที่เดียว" />
        <meta property="og:title" content="สถานที่ท่องเที่ยวทั้งหมดในอุตรดิตถ์ — UTTGO" />
        <meta property="og:description" content="รวมสถานที่ท่องเที่ยว ร้านอาหาร ที่พัก และสถานที่น่าสนใจทุกแห่งในจังหวัดอุตรดิตถ์" />
        <meta property="og:image" content="https://www.uttgo.com/img/hero-bg.jpg" />
        <meta property="og:type" content="website" />
        <link rel="canonical" href="https://www.uttgo.com/listings" />
      </Helmet>
      <div className="max-w-7xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold mb-6">
          <i className="fa fa-list mr-2 text-blue-900 "></i>
          รายการทั้งหมด
          {selectedAmphoe && <span className="ml-2 text-base font-normal text-blue-600 ">— {selectedAmphoe.name}</span>}
        </h1>
        {isLoading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => <CardSkeleton key={i} />)}
          </div>
        )}
        {!isLoading && !allItems.length && <EmptyState />}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          {allItems.map(l => <PostCard key={l.id} listing={l} />)}
        </div>
        {data && <LoadMoreButton hasMore={data.has_more} isLoading={isFetching} onLoad={() => setPage(p => p + 1)} />}
      </div>
    </>
  )
}

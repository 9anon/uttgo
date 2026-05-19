import { useState, useEffect } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Helmet } from 'react-helmet-async'
import api from '@/utils/api'
import { useAmphoe } from '@/context/AmphoeContext'
import type { Listing } from '@/types/listing'
import PostCard from '@/components/ui/PostCard'
import Spinner from '@/components/ui/Spinner'
import LoadMoreButton from '@/components/ui/LoadMoreButton'
import { usePaginatedItems } from '@/hooks/usePaginatedItems'

export default function LatestPage() {
  const { selectedAmphoe } = useAmphoe()
  const amphoeId = selectedAmphoe?.id ?? 0
  const [page, setPage] = useState(1)

  useEffect(() => { setPage(1) }, [amphoeId])

  const params: Record<string, number> = { page, limit: 12 }
  if (amphoeId) params.amphoe_id = amphoeId

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ['latest', page, amphoeId],
    queryFn: () => api.get('/api/latest.php', { params }).then(r => r.data),
  })
  const allItems = usePaginatedItems<Listing>(data, page, currentPage => ['latest', currentPage, amphoeId])

  return (
    <>
      <Helmet>
        <title>สถานที่ล่าสุดในอุตรดิตถ์ — UTTGO</title>
        <meta name="description" content="สถานที่ท่องเที่ยว ร้านอาหาร และที่พักที่เพิ่งเพิ่มใหม่ล่าสุดในจังหวัดอุตรดิตถ์ อัปเดตทุกวัน" />
        <meta property="og:title" content="สถานที่ล่าสุดในอุตรดิตถ์ — UTTGO" />
        <meta property="og:description" content="สถานที่ท่องเที่ยว ร้านอาหาร และที่พักล่าสุดในจังหวัดอุตรดิตถ์ อัปเดตทุกวัน" />
        <meta property="og:image" content="https://www.uttgo.com/img/hero-bg.jpg" />
        <meta property="og:type" content="website" />
        <link rel="canonical" href="https://www.uttgo.com/latest" />
      </Helmet>
      <div className="max-w-7xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold mb-6"><i className="fa fa-clock-o mr-2 text-blue-900 "></i>รายการล่าสุด</h1>
        {isLoading && <Spinner />}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          {allItems.map(l => <PostCard key={l.id} listing={l} />)}
        </div>
        {data && <LoadMoreButton hasMore={data.has_more} isLoading={isFetching} onLoad={() => setPage(p => p + 1)} />}
      </div>
    </>
  )
}

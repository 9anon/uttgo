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

export default function AmphoePage() {
  const { amphoe_id } = useParams()
  const [page, setPage] = useState(1)

  useEffect(() => { setPage(1) }, [amphoe_id])

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ['amphoe', amphoe_id, page],
    queryFn: () => api.get('/api/amphoe.php', { params: { id: amphoe_id, page, limit: 12 } }).then(r => r.data),
    enabled: !!amphoe_id,
  })
  const allItems = usePaginatedItems<Listing>(data, page, currentPage => ['amphoe', amphoe_id, currentPage])

  return (
    <>
      <Helmet>
        <title>{data?.amphoe?.name ? `${data.amphoe.name} — สถานที่ท่องเที่ยว UTTGO` : 'อำเภอ — UTTGO'}</title>
        <meta name="description" content={data?.amphoe?.name ? `รวมสถานที่ท่องเที่ยว ร้านอาหาร และที่พักใน${data.amphoe.name} จังหวัดอุตรดิตถ์ ครบทุกแหล่งท่องเที่ยวที่ UTTGO` : 'สถานที่ท่องเที่ยวในจังหวัดอุตรดิตถ์'} />
        <meta property="og:title" content={data?.amphoe?.name ? `${data.amphoe.name} — UTTGO` : 'อำเภอ — UTTGO'} />
        <meta property="og:description" content={data?.amphoe?.name ? `สถานที่ท่องเที่ยว ร้านอาหาร และที่พักใน${data.amphoe.name} จังหวัดอุตรดิตถ์` : 'สถานที่ท่องเที่ยวในจังหวัดอุตรดิตถ์'} />
        <meta property="og:image" content="https://www.uttgo.com/img/hero-bg.jpg" />
        <meta property="og:type" content="website" />
        <link rel="canonical" href={`https://www.uttgo.com/amphoe/${amphoe_id}`} />
      </Helmet>
      <div className="max-w-7xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold mb-6">
          <i className="fa fa-map-marker mr-2 text-red-400"></i>
          {data?.amphoe?.name ?? 'กำลังโหลด...'}
          {data && <span className="text-sm font-normal ml-2" style={{ color: 'var(--muted)' }}>({data.total} รายการ)</span>}
        </h1>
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

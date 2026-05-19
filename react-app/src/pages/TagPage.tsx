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

export default function TagPage() {
  const { tag = '' } = useParams()
  const [page, setPage] = useState(1)

  useEffect(() => { setPage(1) }, [tag])

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ['tags', tag, page],
    queryFn: () => api.get('/api/tags.php', { params: { tag, page, limit: 12 } }).then(r => r.data),
    enabled: !!tag,
  })
  const allItems = usePaginatedItems<Listing>(data, page, currentPage => ['tags', tag, currentPage])

  return (
    <>
      <Helmet>
        <title>#{tag} — UTTGO</title>
        <meta name="description" content={`ค้นหาสถานที่และบทความที่เกี่ยวกับ "${tag}" ในจังหวัดอุตรดิตถ์ที่ UTTGO`} />
        <meta property="og:title" content={`#${tag} — UTTGO`} />
        <meta property="og:description" content={`สถานที่และบทความที่เกี่ยวกับ "${tag}" ในจังหวัดอุตรดิตถ์`} />
        <meta property="og:image" content="https://www.uttgo.com/img/hero-bg.jpg" />
        <link rel="canonical" href={`https://www.uttgo.com/tags/${tag}`} />
      </Helmet>
      <div className="max-w-7xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold mb-6"><i className="fa fa-tag mr-2"></i>#{tag}</h1>
        {isLoading && <Spinner />}
        {!isLoading && !allItems.length && <EmptyState message={`ไม่พบรายการสำหรับ #${tag}`} />}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          {allItems.map(l => <PostCard key={l.id} listing={l} />)}
        </div>
        {data && <LoadMoreButton hasMore={data.has_more} isLoading={isFetching} onLoad={() => setPage(p => p + 1)} />}
      </div>
    </>
  )
}

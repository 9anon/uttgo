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

interface PageData { pinned: Listing[]; items: Listing[]; total: number; page: number; has_more: boolean }

function CategoryPostPage({ endpoint, title, icon, description, canonicalPath }: { endpoint: string; title: string; icon: string; description: string; canonicalPath: string }) {
  const { selectedAmphoe } = useAmphoe()
  const amphoeId = selectedAmphoe?.id ?? 0
  const [page, setPage] = useState(1)

  useEffect(() => { setPage(1) }, [amphoeId])

  const params: Record<string, number> = { page, limit: 12 }
  if (amphoeId) params.amphoe_id = amphoeId

  const { data, isLoading, isFetching } = useQuery<PageData>({
    queryKey: [endpoint, page, amphoeId],
    queryFn: () => api.get(`/api/${endpoint}.php`, { params }).then(r => r.data),
  })
  const allItems = usePaginatedItems(data, page, currentPage => [endpoint, currentPage, amphoeId])

  return (
    <>
      <Helmet>
        <title>{title} อุตรดิตถ์ — UTTGO</title>
        <meta name="description" content={description} />
        <meta property="og:title" content={`${title} อุตรดิตถ์ — UTTGO`} />
        <meta property="og:description" content={description} />
        <meta property="og:image" content="https://www.uttgo.com/img/hero-bg.jpg" />
        <meta property="og:type" content="website" />
        <link rel="canonical" href={`https://www.uttgo.com${canonicalPath}`} />
      </Helmet>
      <div className="max-w-7xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold mb-6"><i className={`fa ${icon} mr-2 text-blue-900 `}></i>{title}</h1>

        {data?.pinned && data.pinned.length > 0 && (
          <div className="mb-8">
            <h2 className="text-base font-semibold mb-4 flex items-center gap-2" style={{ color: 'var(--muted)' }}>
              <i className="fa fa-star text-amber-400"></i>แนะนำ / Pinned
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
              {data.pinned.map(l => <PostCard key={l.id} listing={l} />)}
            </div>
          </div>
        )}

        {isLoading && <Spinner />}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          {allItems.map(l => <PostCard key={l.id} listing={l} />)}
        </div>
        {data && <LoadMoreButton hasMore={data.has_more} isLoading={isFetching} onLoad={() => setPage(p => p + 1)} />}
      </div>
    </>
  )
}

export function TravelPage() {
  return <CategoryPostPage endpoint="travel" title="ที่เที่ยว อุตรดิตถ์" icon="fa-camera"
    description="รวมสถานที่ท่องเที่ยวในจังหวัดอุตรดิตถ์ วัด น้ำตก ภูเขา และแหล่งท่องเที่ยวธรรมชาติที่น่าสนใจ"
    canonicalPath="/travel" />
}
export function HotelPage() {
  return <CategoryPostPage endpoint="hotel" title="ที่พัก โรงแรม รีสอร์ท" icon="fa-bed"
    description="รวมที่พัก โรงแรม รีสอร์ท และเกสต์เฮาส์ในจังหวัดอุตรดิตถ์ ครบทุกระดับราคา"
    canonicalPath="/hotel" />
}
export function FoodPage() {
  return <CategoryPostPage endpoint="food" title="อาหาร ร้านอาหาร" icon="fa-cutlery"
    description="รวมร้านอาหาร อาหารท้องถิ่น ของกิน และคาเฟ่แนะนำในจังหวัดอุตรดิตถ์"
    canonicalPath="/food" />
}

export default TravelPage

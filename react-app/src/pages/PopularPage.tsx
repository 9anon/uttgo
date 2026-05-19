import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import api from '@/utils/api'
import { useAmphoe } from '@/context/AmphoeContext'
import type { PopularItem } from '@/types/api'
import { postImageUrl, blogImageUrl } from '@/utils/imageUrl'

export default function PopularPage() {
  const { selectedAmphoe } = useAmphoe()
  const amphoeId = selectedAmphoe?.id ?? 0

  const { data, isLoading } = useQuery<{ items: PopularItem[] }>({
    queryKey: ['popular', amphoeId],
    queryFn: () => api.get('/api/popular.php', { params: amphoeId ? { amphoe_id: amphoeId } : {} }).then(r => r.data),
  })

  return (
    <>
      <Helmet>
        <title>สถานที่ยอดนิยมในอุตรดิตถ์ — UTTGO</title>
        <meta name="description" content="50 อันดับสถานที่ท่องเที่ยว ร้านอาหาร และที่พักยอดนิยมที่ได้รับความสนใจมากที่สุดในจังหวัดอุตรดิตถ์" />
        <meta property="og:title" content="สถานที่ยอดนิยมในอุตรดิตถ์ Top 50 — UTTGO" />
        <meta property="og:description" content="50 อันดับสถานที่ท่องเที่ยว ร้านอาหาร และที่พักยอดนิยมในจังหวัดอุตรดิตถ์" />
        <meta property="og:image" content="https://www.uttgo.com/img/hero-bg.jpg" />
        <meta property="og:type" content="website" />
        <link rel="canonical" href="https://www.uttgo.com/popular" />
      </Helmet>
      <div className="max-w-4xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold mb-6"><i className="fa fa-fire mr-2 text-red-500"></i>ยอดนิยม Top 50</h1>
        {isLoading && (
          <div className="space-y-3">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="flex items-center gap-4 p-3 rounded-xl border" style={{ background: 'var(--card)', borderColor: 'var(--border)' }}>
                <div className="w-8 h-8 bg-gray-200  animate-pulse rounded-full shrink-0"></div>
                <div className="w-16 h-12 bg-gray-200  animate-pulse rounded-lg shrink-0"></div>
                <div className="flex-1 space-y-2">
                  <div className="h-4 w-1/2 bg-gray-200  animate-pulse rounded"></div>
                  <div className="h-3 w-1/4 bg-gray-200  animate-pulse rounded"></div>
                </div>
              </div>
            ))}
          </div>
        )}
        <div className="space-y-3">
          {data?.items.map(item => (
            <Link key={`${item.type}-${item.id}`}
                  to={item.type === 'blog' ? `/blog/${item.id}` : `/listing/${item.slug}`}
                  className="flex items-center gap-4 p-3 rounded-xl border hover:shadow-md transition-shadow group"
                  style={{ background: 'var(--card)', borderColor: 'var(--border)' }}>
              <span className="text-xl font-bold w-8 text-center shrink-0" style={{ color: item.rank <= 3 ? '#F59E0B' : 'var(--muted)' }}>
                {item.rank}
              </span>
              <img
                src={item.type === 'blog' ? blogImageUrl(item.image) : postImageUrl(item.image)}
                alt={item.title}
                className="w-16 h-12 object-cover rounded-lg shrink-0"
                loading="lazy"
              />
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm line-clamp-1 group-hover:text-blue-600 transition-colors">{item.title}</p>
                <p className="text-xs mt-0.5" style={{ color: 'var(--muted)' }}>
                  <span className={`inline-block px-1.5 py-0.5 rounded text-xs mr-2 ${item.type === 'blog' ? 'bg-purple-100  text-purple-700 ' : 'bg-blue-100  text-blue-700 '}`}>
                    {item.type === 'blog' ? 'บทความ' : 'สถานที่'}
                  </span>
                  <i className="fa fa-eye mr-1"></i>{item.view.toLocaleString()} ครั้ง
                </p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </>
  )
}

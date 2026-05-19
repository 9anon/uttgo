import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import api from '@/utils/api'
import type { Keyword } from '@/types/keyword'
import Spinner from '@/components/ui/Spinner'

export default function KeywordsPage() {
  const { data, isLoading } = useQuery<Keyword[]>({
    queryKey: ['keywords'],
    queryFn: () => api.get('/api/keywords.php').then(r => r.data),
  })

  return (
    <>
      <Helmet><title>คำค้นหายอดนิยม — UTTGO</title></Helmet>
      <div className="max-w-4xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold mb-6"><i className="fa fa-tags mr-2 text-blue-900 "></i>คำค้นหายอดนิยม</h1>
        {isLoading && <Spinner />}
        <div className="flex flex-wrap gap-3">
          {data?.map(k => (
            <Link key={k.name} to={`/tags/${encodeURIComponent(k.name)}`}
                  className="flex items-center gap-2 px-4 py-2 rounded-full border hover:shadow-md hover:border-blue-400 transition-all text-sm font-medium"
                  style={{ background: 'var(--card)', borderColor: 'var(--border)' }}>
              <span>{k.name}</span>
              <span className="text-xs px-1.5 py-0.5 rounded-full" style={{ background: 'var(--bg)', color: 'var(--muted)' }}>
                {k.view.toLocaleString()}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </>
  )
}

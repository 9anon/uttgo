import { useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Helmet } from 'react-helmet-async'
import api from '@/utils/api'
import Spinner from '@/components/ui/Spinner'
import ErrorMessage from '@/components/ui/ErrorMessage'

export default function CmsPage() {
  const { page_slug } = useParams()

  const { data, isLoading, isError } = useQuery({
    queryKey: ['page', page_slug],
    queryFn: () => api.get('/api/page.php', { params: { slug: page_slug } }).then(r => r.data),
    enabled: !!page_slug,
  })

  if (isLoading) return <div className="max-w-3xl mx-auto px-4 py-12"><Spinner /></div>
  if (isError) return <div className="max-w-3xl mx-auto px-4 py-12"><ErrorMessage /></div>

  return (
    <>
      <Helmet><title>{data?.title} — UTTGO</title></Helmet>
      <div className="max-w-3xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold mb-6">{data?.title}</h1>
        <div className="prose prose-sm max-w-none "
             dangerouslySetInnerHTML={{ __html: data?.content ?? '' }} />
      </div>
    </>
  )
}

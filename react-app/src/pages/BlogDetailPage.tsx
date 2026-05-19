import { useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Helmet } from 'react-helmet-async'
import api from '@/utils/api'
import type { Blog } from '@/types/blog'
import { blogImageUrl } from '@/utils/imageUrl'
import Spinner from '@/components/ui/Spinner'
import ErrorMessage from '@/components/ui/ErrorMessage'
import ShareButtons from '@/components/ui/ShareButtons'
import SaveButton from '@/components/ui/SaveButton'
import LikeLoveButtons from '@/components/ui/LikeLoveButtons'
import { JsonLd, blogPostingSchema, breadcrumbSchema } from '@/components/seo/JsonLd'

export default function BlogDetailPage() {
  const { blog_id } = useParams()
  const id = parseInt(blog_id ?? '0')

  const { data: blog, isLoading, isError } = useQuery<Blog>({
    queryKey: ['blog', id],
    queryFn: () => api.get('/api/blog.php', { params: { id } }).then(r => r.data),
    enabled: id > 0,
  })

  useEffect(() => {
    if (id > 0) {
      api.post('/api/view.php', { id, type: 'blog' }).catch(() => {})
    }
    if (blog?.title) {
      document.title = `${blog.title} — UTTGO`
    }
  }, [id, blog?.title])

  if (isLoading) return <div className="max-w-3xl mx-auto px-4 py-12"><Spinner /></div>
  if (isError || !blog) return <div className="max-w-3xl mx-auto px-4 py-12"><ErrorMessage /></div>

  return (
    <>
      <Helmet>
        <title>{blog.title} — UTTGO</title>
        <meta name="description" content={blog.paragraph?.slice(0, 160)} />
        <meta property="og:title" content={blog.title} />
        <meta property="og:description" content={blog.paragraph?.slice(0, 160)} />
        <meta property="og:image" content={`https://www.uttgo.com/blogImage/${blog.cover}`} />
        <meta property="og:url" content={`https://www.uttgo.com/blog/${blog.id}`} />
        <meta property="og:type" content="article" />
        <link rel="canonical" href={`https://www.uttgo.com/blog/${blog.id}`} />
      </Helmet>
      <JsonLd schema={blogPostingSchema(blog)} />
      <JsonLd schema={breadcrumbSchema([
        { name: 'หน้าหลัก', url: '/' },
        { name: 'บทความ', url: '/blogs' },
        { name: blog.title, url: `/blog/${blog.id}` },
      ])} />
      <div className="max-w-3xl mx-auto px-4 py-8">
        <nav className="text-xs mb-4 flex items-center gap-1" style={{ color: 'var(--muted)' }}>
          <Link to="/" className="hover:text-blue-600">หน้าหลัก</Link>
          <i className="fa fa-angle-right"></i>
          <Link to="/blogs" className="hover:text-blue-600">บทความ</Link>
          <i className="fa fa-angle-right"></i>
          <span className="truncate max-w-xs">{blog.title}</span>
        </nav>

        <h1 className="text-2xl md:text-3xl font-bold mb-4 leading-snug">{blog.title}</h1>

        <div className="flex items-center gap-4 text-sm mb-6" style={{ color: 'var(--muted)' }}>
          {blog.cat_name && <span><i className="fa fa-tag mr-1"></i>{blog.cat_name}</span>}
          <span><i className="fa fa-calendar mr-1"></i>{blog.date_thai}</span>
          <span><i className="fa fa-eye mr-1"></i>{blog.view.toLocaleString()} ครั้ง</span>
        </div>

        {blog.cover && (
          <img
            src={blogImageUrl(blog.cover)}
            alt={blog.title}
            className="w-full rounded-xl mb-6 aspect-video object-cover shadow-md"
            loading="lazy"
            decoding="async"
          />
        )}

        {blog.description ? (
          <div className="prose prose-sm max-w-none" dangerouslySetInnerHTML={{ __html: blog.description }} />
        ) : (
          <p className="text-base leading-relaxed">{blog.paragraph}</p>
        )}

        <div className="mt-8 pt-6 border-t flex flex-col items-center gap-4" style={{ borderColor: 'var(--border)' }}>
          <div className="flex items-center gap-3">
            <LikeLoveButtons postId={blog.id} postType="blog" initialLove={blog.love ?? 0} />
            <SaveButton
            item={{
              id: blog.id,
              type: 'blog',
              title: blog.title,
              image: blog.cover,
              slug: String(blog.id),
              cat_name: blog.cat_name,
              date_thai: blog.date_thai,
            }}
            size="lg"
            showLabel={true}
          />
          </div>
          <div className="w-full">
            <p className="text-sm font-medium mb-3 text-center" style={{ color: 'var(--muted)' }}>แชร์บทความนี้</p>
            <ShareButtons title={blog.title} />
          </div>
        </div>
      </div>
    </>
  )
}

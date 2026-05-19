import { Link } from 'react-router-dom'
import type { Blog } from '@/types/blog'
import { blogImageUrl } from '@/utils/imageUrl'

interface Props {
  blog: Blog
  viewMode?: 'grid' | 'list'
}

export default function BlogCard({ blog, viewMode = 'grid' }: Props) {
  const href = `/blog/${blog.id}`

  if (viewMode === 'list') {
    return (
      <div className="flex gap-4 rounded-xl border p-3 hover:shadow-md transition-shadow group"
           style={{ background: 'var(--card)', borderColor: 'var(--border)' }}>
        <Link to={href} className="shrink-0 w-32 h-24 rounded-lg overflow-hidden bg-gray-100 ">
          <img src={blogImageUrl(blog.cover)} alt={blog.title}
               className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" loading="lazy" decoding="async" />
        </Link>
        <div className="flex flex-col justify-between min-w-0">
          {blog.cat_name && (
            <span className="self-start text-[10px] font-semibold px-2 py-0.5 rounded-full mb-1 bg-blue-100 text-blue-700  ">
              {blog.cat_name}
            </span>
          )}
          <h3 className="font-semibold text-sm leading-snug line-clamp-2 group-hover:text-blue-600 transition-colors">
            <Link to={href}>{blog.title}</Link>
          </h3>
          <p className="text-xs line-clamp-2 mt-1" style={{ color: 'var(--muted)' }}>{blog.paragraph}</p>
          <div className="flex items-center gap-3 text-xs mt-2" style={{ color: 'var(--muted)' }}>
            <span><i className="fa fa-calendar mr-1"></i>{blog.date_thai}</span>
            <span><i className="fa fa-eye mr-1"></i>{blog.view.toLocaleString()}</span>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="rounded-xl border flex flex-col overflow-hidden hover:shadow-md transition-shadow group"
         style={{ background: 'var(--card)', borderColor: 'var(--border)' }}>
      <Link to={href} className="block overflow-hidden aspect-video bg-gray-100 ">
        <img src={blogImageUrl(blog.cover)} alt={blog.title}
             className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" loading="lazy" decoding="async" />
      </Link>
      <div className="p-3 flex-1 flex flex-col gap-2">
        <div className="flex items-center gap-2 flex-wrap">
          {blog.featured && (
            <span className="text-[10px] bg-amber-400 text-gray-900 font-semibold px-2 py-0.5 rounded-full">แนะนำ</span>
          )}
          {blog.cat_name && (
            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-blue-100 text-blue-700  ">
              {blog.cat_name}
            </span>
          )}
        </div>
        <h3 className="font-semibold text-sm leading-snug line-clamp-2 group-hover:text-blue-600 transition-colors">
          <Link to={href}>{blog.title}</Link>
        </h3>
        <p className="text-xs line-clamp-2" style={{ color: 'var(--muted)' }}>{blog.paragraph}</p>
        <div className="mt-auto flex items-center gap-3 text-xs" style={{ color: 'var(--muted)' }}>
          <span><i className="fa fa-calendar mr-1"></i>{blog.date_thai}</span>
          <span><i className="fa fa-eye mr-1"></i>{blog.view.toLocaleString()}</span>
        </div>
      </div>
    </div>
  )
}

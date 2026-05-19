import { Link } from 'react-router-dom'
import type { Listing } from '@/types/listing'
import PostCard from '@/components/ui/PostCard'

interface Props {
  title: string
  icon: string
  items: Listing[]
  seeAllHref: string
}

export default function PostSection({ title, icon, items, seeAllHref }: Props) {
  if (!items.length) return null
  return (
    <section className="mb-12">
      <div className="flex items-center justify-between mb-5">
        <h2 className="text-2xl font-bold flex items-center gap-2">
          <i className={`fa ${icon} text-blue-900 `}></i>
          {title}
        </h2>
        <Link to={seeAllHref} className="text-sm text-blue-700  hover:underline flex items-center gap-1">
          ดูทั้งหมด <i className="fa fa-angle-right"></i>
        </Link>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
        {items.map(l => <PostCard key={l.id} listing={l} />)}
      </div>
    </section>
  )
}

import { Link } from 'react-router-dom'
import type { Listing } from '@/types/listing'
import { postImageUrl } from '@/utils/imageUrl'

interface Props {
  listing: Listing
  rank?: number
}

export default function PostCard({ listing, rank }: Props) {
  const href = `/listing/${listing.slug}`

  return (
    <div className="rounded-xl border flex flex-col overflow-hidden hover:shadow-lg transition-all duration-300 group"
         style={{ background: 'var(--card)', borderColor: 'var(--border)' }}>
      <div className="relative">
        <Link to={href} className="block overflow-hidden aspect-video bg-gray-100 ">
          <img
            src={postImageUrl(listing.image)}
            alt={listing.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            loading="lazy"
            decoding="async"
          />
        </Link>
        {rank && (
          <span className="absolute top-2 left-2 bg-blue-900 text-white text-xs font-bold px-2 py-0.5 rounded-full">
            #{rank}
          </span>
        )}
        {listing.featured && (
          <span className="absolute top-2 right-2 bg-amber-400 text-gray-900 text-xs font-semibold px-2 py-0.5 rounded-full">
            <i className="fa fa-star mr-1"></i>แนะนำ
          </span>
        )}
        {listing.official && (
          <span className="absolute top-2 right-2 bg-green-500 text-white text-xs font-semibold px-2 py-0.5 rounded-full">
            <i className="fa fa-check-circle mr-1"></i>ทางการ
          </span>
        )}
      </div>

      <div className="p-3 flex-1 flex flex-col gap-2">
        <h3 className="font-semibold text-sm leading-snug line-clamp-2 group-hover:text-blue-700  transition-colors">
          <Link to={href}>{listing.title}</Link>
        </h3>

        <div className="mt-auto flex items-center justify-between text-xs" style={{ color: 'var(--muted)' }}>
          <span className="flex items-center gap-1">
            <i className="fa fa-map-marker text-red-400"></i>
            {listing.amphoe_name || listing.cat_name}
          </span>
          <span className="flex items-center gap-1">
            <i className="fa fa-eye text-blue-400"></i>
            {listing.view.toLocaleString()}
          </span>
        </div>
      </div>
    </div>
  )
}

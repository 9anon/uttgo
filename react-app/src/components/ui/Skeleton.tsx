interface SkeletonProps {
  className?: string
}

export default function Skeleton({ className = '' }: SkeletonProps) {
  return (
    <div
      className={`animate-pulse rounded-md bg-gray-200  ${className}`}
    />
  )
}

export function CardSkeleton() {
  return (
    <div className="rounded-xl border flex flex-col overflow-hidden" style={{ borderColor: 'var(--border)', background: 'var(--card)' }}>
      <Skeleton className="aspect-video w-full rounded-none" />
      <div className="p-3 space-y-3">
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-3 w-1/2" />
        <div className="flex justify-between pt-2">
          <Skeleton className="h-3 w-1/4" />
          <Skeleton className="h-3 w-1/4" />
        </div>
      </div>
    </div>
  )
}

export function BlogCardSkeleton() {
  return (
    <div className="rounded-xl border flex flex-col overflow-hidden" style={{ borderColor: 'var(--border)', background: 'var(--card)' }}>
      <Skeleton className="aspect-video w-full rounded-none" />
      <div className="p-3 space-y-3">
        <Skeleton className="h-4 w-5/6" />
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-3 w-2/3" />
      </div>
    </div>
  )
}

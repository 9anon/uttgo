interface Props {
  onLoad: () => void
  isLoading: boolean
  hasMore: boolean
}

export default function LoadMoreButton({ onLoad, isLoading, hasMore }: Props) {
  if (!hasMore) return null
  return (
    <div className="flex justify-center mt-8">
      <button
        onClick={onLoad}
        disabled={isLoading}
        className="px-6 py-2.5 bg-blue-900 text-white rounded-full text-sm font-medium hover:bg-blue-800 disabled:opacity-50 transition-colors flex items-center gap-2"
      >
        {isLoading
          ? <><i className="fa fa-spinner fa-spin"></i> กำลังโหลด...</>
          : <><i className="fa fa-chevron-down"></i> โหลดเพิ่มเติม</>
        }
      </button>
    </div>
  )
}

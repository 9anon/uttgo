interface Props {
  title: string
  url?: string
}

export default function ShareButtons({ title, url }: Props) {
  const shareUrl = url ?? window.location.href
  const encoded = encodeURIComponent(shareUrl)
  const encodedTitle = encodeURIComponent(title)

  function copyLink() {
    navigator.clipboard.writeText(shareUrl).catch(() => {})
  }

  return (
    <div className="flex items-center gap-2 flex-wrap">
      <a href={`https://www.facebook.com/share.php?u=${encoded}`} target="_blank" rel="noreferrer"
         className="flex items-center gap-1.5 text-sm px-3 py-1.5 rounded-full bg-blue-600 text-white hover:bg-blue-700 transition-colors">
        <i className="fa fa-facebook"></i> แชร์
      </a>
      <a href={`https://twitter.com/share?url=${encoded}&text=${encodedTitle}`} target="_blank" rel="noreferrer"
         className="flex items-center gap-1.5 text-sm px-3 py-1.5 rounded-full bg-sky-500 text-white hover:bg-sky-600 transition-colors">
        <i className="fa fa-twitter"></i> ทวีต
      </a>
      <a href={`https://wa.me/?text=${encodedTitle}%20${encoded}`} target="_blank" rel="noreferrer"
         className="flex items-center gap-1.5 text-sm px-3 py-1.5 rounded-full bg-green-500 text-white hover:bg-green-600 transition-colors">
        <i className="fa fa-whatsapp"></i> ส่ง
      </a>
      <button onClick={copyLink}
              className="flex items-center gap-1.5 text-sm px-3 py-1.5 rounded-full border hover:bg-gray-50  transition-colors"
              style={{ borderColor: 'var(--border)', color: 'var(--muted)' }}>
        <i className="fa fa-copy"></i> คัดลอก
      </button>
    </div>
  )
}

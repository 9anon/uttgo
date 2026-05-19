import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import { useSaved, type SavedItem } from '@/context/SavedContext'
import { postImageUrl, blogImageUrl } from '@/utils/imageUrl'

const GRID = 'grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5'

interface CardProps {
  item: SavedItem
  selecting: boolean
  selected: boolean
  onToggle: () => void
}

function SavedCard({ item, selecting, selected, onToggle }: CardProps) {
  const isListing = item.type === 'listing'
  const to  = isListing ? `/listing/${item.slug}` : `/blog/${item.id}`
  const src = isListing ? postImageUrl(item.image) : blogImageUrl(item.image)
  const sub = isListing ? (item.amphoe_name || item.cat_name) : item.date_thai

  return (
    <div
      onClick={selecting ? onToggle : undefined}
      className={`h-full rounded-xl border flex flex-col overflow-hidden transition-all duration-200 group
        ${selecting ? 'cursor-pointer' : 'hover:shadow-md'}
        ${selected ? 'ring-2 ring-blue-500 border-blue-400' : ''}
      `}
      style={{ background: 'var(--card)', borderColor: selected ? undefined : 'var(--border)' }}
    >
      {/* Image */}
      <div className="relative shrink-0">
        {selecting ? (
          <div className="block aspect-video overflow-hidden bg-slate-100">
            <img src={src} alt={item.title}
                 className={`w-full h-full object-cover transition-all duration-300 ${selected ? 'brightness-75' : ''}`}
                 loading="lazy" />
          </div>
        ) : (
          <Link to={to} className="block aspect-video overflow-hidden bg-slate-100">
            <img src={src} alt={item.title}
                 className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                 loading="lazy" />
          </Link>
        )}

        {/* Checkbox หรือ badge */}
        <div className="absolute top-2 left-2">
          {selecting ? (
            <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all shadow
              ${selected ? 'bg-blue-500 border-blue-500' : 'bg-white/90 border-slate-300'}`}>
              {selected && <i className="fas fa-check text-white text-[10px]"></i>}
            </div>
          ) : (
            <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded shadow-sm ${
              isListing ? 'bg-red-100 text-red-600' : 'bg-purple-100 text-purple-600'
            }`}>
              {isListing ? 'สถานที่' : 'บทความ'}
            </span>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="p-3 flex-1 flex flex-col">
        <h3 className={`font-semibold text-xs leading-snug line-clamp-2 flex-1 transition-colors ${
          selecting ? '' : 'group-hover:text-blue-600'
        }`}>
          {selecting ? item.title || '—' : <Link to={to}>{item.title || '—'}</Link>}
        </h3>
        <p className="text-[11px] mt-2 truncate" style={{ color: 'var(--muted)' }}>
          {sub
            ? <><i className={`fas ${isListing ? 'fa-map-marker-alt' : 'fa-calendar-alt'} mr-1`}></i>{sub}</>
            : <span className="opacity-0">-</span>
          }
        </p>
      </div>
    </div>
  )
}

export default function SavedPage() {
  const { items, count, remove, clear } = useSaved()
  const [selecting, setSelecting]   = useState(false)
  const [selected, setSelected]     = useState<Set<string>>(new Set())

  const listings = items.filter(i => i.type === 'listing')
  const blogs    = items.filter(i => i.type === 'blog')

  const key = (item: SavedItem) => `${item.type}-${item.id}`

  function toggleItem(item: SavedItem) {
    setSelected(prev => {
      const next = new Set(prev)
      next.has(key(item)) ? next.delete(key(item)) : next.add(key(item))
      return next
    })
  }

  function toggleAll() {
    if (selected.size === items.length) {
      setSelected(new Set())
    } else {
      setSelected(new Set(items.map(key)))
    }
  }

  function deleteSelected() {
    if (!selected.size) return
    if (!confirm(`ลบ ${selected.size} รายการที่เลือก?`)) return
    items.filter(i => selected.has(key(i))).forEach(i => remove(i.id, i.type))
    setSelected(new Set())
    setSelecting(false)
  }

  function cancelSelect() {
    setSelected(new Set())
    setSelecting(false)
  }

  const allSelected = selected.size === items.length && items.length > 0

  return (
    <>
      <Helmet><title>รายการบันทึก — UTTGO</title></Helmet>
      <div className="max-w-7xl mx-auto px-4 py-8">

        {/* Header */}
        <div className="flex items-start justify-between mb-6 flex-wrap gap-3">
          <div>
            <h1 className="text-2xl font-bold">
              <i className="fas fa-bookmark mr-2 text-blue-700"></i>รายการบันทึก
            </h1>
            {count > 0 && (
              <p className="text-sm mt-1" style={{ color: 'var(--muted)' }}>
                {selecting && selected.size > 0
                  ? `เลือกแล้ว ${selected.size} จาก ${count} รายการ`
                  : `บันทึกไว้ ${count} รายการ`
                }
              </p>
            )}
          </div>

          {count > 0 && (
            <div className="flex items-center gap-2 flex-wrap">
              {!selecting ? (
                <>
                  <button
                    onClick={() => setSelecting(true)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors"
                  >
                    <i className="fas fa-check-square"></i>เลือกลบ
                  </button>
                  <button
                    onClick={() => { if (confirm('ล้างรายการบันทึกทั้งหมด?')) clear() }}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm border border-slate-200 text-red-500 hover:bg-red-50 transition-colors"
                  >
                    <i className="fa fa-trash"></i>ล้างทั้งหมด
                  </button>
                </>
              ) : (
                <>
                  <button
                    onClick={toggleAll}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors"
                  >
                    <i className={`fas ${allSelected ? 'fa-square' : 'fa-check-square'}`}></i>
                    {allSelected ? 'ยกเลิกทั้งหมด' : 'เลือกทั้งหมด'}
                  </button>
                  <button
                    onClick={deleteSelected}
                    disabled={selected.size === 0}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm bg-red-500 text-white hover:bg-red-600 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                  >
                    <i className="fa fa-trash"></i>ลบที่เลือก {selected.size > 0 && `(${selected.size})`}
                  </button>
                  <button
                    onClick={cancelSelect}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm border border-slate-200 text-slate-500 hover:bg-slate-50 transition-colors"
                  >
                    <i className="fa fa-times"></i>ยกเลิก
                  </button>
                </>
              )}
            </div>
          )}
        </div>

        {/* Empty */}
        {count === 0 && (
          <div className="text-center py-20">
            <i className="far fa-bookmark text-5xl mb-4 block" style={{ color: 'var(--muted)' }}></i>
            <p className="text-lg font-semibold mb-2">ยังไม่มีรายการที่บันทึก</p>
            <p className="text-sm mb-6" style={{ color: 'var(--muted)' }}>
              กดปุ่ม <i className="far fa-bookmark"></i> บนสถานที่หรือบทความที่สนใจ เพื่อบันทึกไว้ดูทีหลัง
            </p>
            <Link to="/" className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-900 text-white rounded-xl text-sm font-medium hover:bg-blue-800 transition-colors">
              <i className="fa fa-home"></i>กลับหน้าหลัก
            </Link>
          </div>
        )}

        {/* Listings */}
        {listings.length > 0 && (
          <section className="mb-10">
            <h2 className="text-sm font-bold mb-4 flex items-center gap-2" style={{ color: 'var(--muted)' }}>
              <i className="fa fa-map-marker text-red-500"></i>สถานที่ ({listings.length})
            </h2>
            <div className={GRID}>
              {listings.map(item => (
                <SavedCard
                  key={key(item)}
                  item={item}
                  selecting={selecting}
                  selected={selected.has(key(item))}
                  onToggle={() => toggleItem(item)}
                />
              ))}
            </div>
          </section>
        )}

        {/* Blogs */}
        {blogs.length > 0 && (
          <section>
            <h2 className="text-sm font-bold mb-4 flex items-center gap-2" style={{ color: 'var(--muted)' }}>
              <i className="fas fa-newspaper text-purple-500"></i>บทความ ({blogs.length})
            </h2>
            <div className={GRID}>
              {blogs.map(item => (
                <SavedCard
                  key={key(item)}
                  item={item}
                  selecting={selecting}
                  selected={selected.has(key(item))}
                  onToggle={() => toggleItem(item)}
                />
              ))}
            </div>
          </section>
        )}
      </div>
    </>
  )
}

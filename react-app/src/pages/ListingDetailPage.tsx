import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Helmet } from 'react-helmet-async'
import api from '@/utils/api'
import type { Listing } from '@/types/listing'
import { postImageUrl } from '@/utils/imageUrl'
import Spinner from '@/components/ui/Spinner'
import ErrorMessage from '@/components/ui/ErrorMessage'
import ShareButtons from '@/components/ui/ShareButtons'
import SaveButton from '@/components/ui/SaveButton'
import LikeLoveButtons from '@/components/ui/LikeLoveButtons'
import { JsonLd, listingSchema, breadcrumbSchema } from '@/components/seo/JsonLd'

export default function ListingDetailPage() {
  const { slug } = useParams()
  const [selectedImg, setSelectedImg] = useState<string | null>(null)
  const [mapProvider, setMapProvider] = useState<'google' | 'osm'>('google')

  const { data: listing, isLoading, isError } = useQuery<Listing>({
    queryKey: ['listing', slug],
    queryFn: () => api.get('/api/listing.php', { params: { id: slug } }).then(r => r.data),
    enabled: !!slug,
  })

  useEffect(() => {
    if (listing?.id) {
      api.post('/api/view.php', { id: listing.id, type: 'listing' }).catch(() => {})
      
      // If the URL has an ID prefix (e.g. 123-slug) but the clean slug is available, redirect
      if (slug && listing.slug && slug !== listing.slug && slug.startsWith(`${listing.id}-`)) {
        window.history.replaceState(null, '', `/listing/${listing.slug}`)
      }
    }
  }, [listing?.id, listing?.slug, slug])

  useEffect(() => {
    if (listing?.title) {
      document.title = `${listing.title} — UTTGO`
    }
  }, [listing?.title])

  if (isLoading) return <div className="max-w-4xl mx-auto px-4 py-12 text-center"><Spinner /></div>
  if (isError || !listing) return <div className="max-w-4xl mx-auto px-4 py-12"><ErrorMessage /></div>

  const thumbUrl = (img: string) => `/api/thumb.php?img=${encodeURIComponent(img)}&w=400`

  let dailySchedule: any = null
  let isDaily = false
  let hoursRaw = listing?.hours ?? ''
  if (hoursRaw.includes('&quot;') || hoursRaw.includes('&#34;')) {
    const txt = document.createElement('textarea')
    txt.innerHTML = hoursRaw
    hoursRaw = txt.value
  }
  if (hoursRaw && hoursRaw.startsWith('{"type":"daily"')) {
    try {
      const parsed = JSON.parse(hoursRaw)
      if (parsed.schedule) {
        dailySchedule = parsed.schedule
        isDaily = true
      }
    } catch (e) {
      console.error(e)
      isDaily = true // Confirmed daily format, but corrupted due to DB column limit
    }
  }

  const getOpenStatus = () => {
    if (!dailySchedule) return null
    const daysMap = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat']
    const now = new Date()
    const utc = now.getTime() + (now.getTimezoneOffset() * 60000)
    const thaiTime = new Date(utc + (3600000 * 7))
    
    const dayKey = daysMap[thaiTime.getDay()]
    const dayData = dailySchedule[dayKey]
    
    if (!dayData || dayData.closed) {
      return { status: 'closed', label: 'ปิดทำการวันนี้' }
    }
    
    const currentHour = thaiTime.getHours()
    const currentMin = thaiTime.getMinutes()
    const currentTimeVal = currentHour * 60 + currentMin
    
    const [openH, openM] = dayData.open.split(':').map(Number)
    const [closeH, closeM] = dayData.close.split(':').map(Number)
    
    const openTimeVal = openH * 60 + openM
    const closeTimeVal = closeH * 60 + closeM
    
    if (currentTimeVal >= openTimeVal && currentTimeVal <= closeTimeVal) {
      return { status: 'open', label: 'เปิดอยู่ตอนนี้' }
    } else {
      return { status: 'closed', label: 'ปิดแล้ว' }
    }
  }
  
  const openStatus = getOpenStatus()

  return (
    <>
      <Helmet>
        <title>{listing.title} — UTTGO</title>
        <meta name="description" content={listing.description?.slice(0, 160)} />
        <meta property="og:title" content={listing.title} />
        <meta property="og:description" content={listing.description?.slice(0, 160)} />
        <meta property="og:image" content={`https://www.uttgo.com/postImage/${listing.image}`} />
        <meta property="og:url" content={`https://www.uttgo.com/listing/${listing.slug}`} />
        <meta property="og:type" content="place" />
        <link rel="canonical" href={`https://www.uttgo.com/listing/${listing.slug}`} />
      </Helmet>
      <JsonLd schema={listingSchema(listing)} />
      <JsonLd schema={breadcrumbSchema([
        { name: 'หน้าหลัก', url: '/' },
        { name: listing.cat_name || 'สถานที่', url: '/listings' },
        { name: listing.title, url: `/listing/${listing.slug}` },
      ])} />
      
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Breadcrumbs */}
        <nav className="text-xs mb-5 flex items-center gap-1 flex-wrap" style={{ color: 'var(--muted)' }}>
          <Link to="/" className="hover:text-blue-600 transition-colors">หน้าหลัก</Link>
          <i className="fa fa-angle-right"></i>
          {listing.cat_name && (
            <>
              <Link to={`/listings`} className="hover:text-blue-600 transition-colors">{listing.cat_name}</Link>
              <i className="fa fa-angle-right"></i>
            </>
          )}
          <span className="truncate max-w-[200px] font-medium" style={{ color: 'var(--fg)' }}>{listing.title}</span>
        </nav>

        <div className="grid md:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="md:col-span-2">
            <h1 className="text-2xl md:text-3xl font-bold leading-tight mb-3">{listing.title}</h1>

            <div className="flex flex-wrap items-center gap-3 mb-5 text-[13px]" style={{ color: 'var(--muted)' }}>
              {listing.amphoe_name && (
                <span className="flex items-center gap-1"><i className="fa fa-map-marker text-red-500"></i>{listing.amphoe_name}</span>
              )}
              <span className="flex items-center gap-1"><i className="fa fa-eye text-blue-500"></i>{listing.view.toLocaleString()} ครั้ง</span>
              {listing.featured && (
                <span className="bg-amber-100 text-amber-700   text-[10px] px-2 py-0.5 rounded font-bold uppercase tracking-wider">
                   <i className="fa fa-star mr-1"></i>แนะนำ
                </span>
              )}
              {listing.official && (
                <span className="bg-blue-100 text-blue-700   text-[10px] px-2 py-0.5 rounded font-bold uppercase tracking-wider">
                   <i className="fa fa-check-circle mr-1"></i>Official
                </span>
              )}
              <div className="flex items-center gap-2 ml-auto">
                <LikeLoveButtons postId={listing.id} initialLove={listing.love} />
                <SaveButton
                  item={{
                    id: listing.id,
                    type: 'listing',
                    title: listing.title,
                    image: listing.image,
                    slug: listing.slug,
                    cat_name: listing.cat_name,
                    amphoe_name: listing.amphoe_name,
                  }}
                  size="sm"
                  showLabel={false}
                />
              </div>
            </div>

            {listing.image && (
              <div className="rounded-2xl overflow-hidden shadow-lg mb-6 cursor-zoom-in" onClick={() => setSelectedImg(listing.image)}>
                <img
                  src={postImageUrl(listing.image)}
                  alt={listing.title}
                  className="w-full aspect-video object-cover"
                  loading="lazy"
                  decoding="async"
                />
              </div>
            )}

            <div className="bg-white  rounded-2xl p-6 md:p-8 border border-slate-100  mb-8 shadow-sm">
              {listing.description_html ? (
                <div className="prose prose-slate max-w-none  prose-p:leading-relaxed"
                     dangerouslySetInnerHTML={{ __html: listing.description_html }} />
              ) : (
                <p className="text-base leading-relaxed whitespace-pre-wrap text-slate-700 ">{listing.description}</p>
              )}

              {listing.keywords && listing.keywords.length > 0 && (
                <div className="mt-8 pt-6 border-t ">
                  <div className="flex flex-wrap gap-2">
                    {listing.keywords.map(k => (
                      <Link key={k.slug} to={`/tags/${k.slug}`}
                            className="text-[11px] px-3 py-1 rounded-lg border border-slate-200  hover:bg-slate-50  transition-colors"
                            style={{ color: 'var(--muted)' }}>
                        #{k.name}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {listing.gallery && listing.gallery.length > 0 && (
              <div className="mb-8">
                <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                  <i className="fa fa-picture-o text-blue-500"></i>
                  แกลเลอรี่รูปภาพ
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {listing.gallery.map((img, i) => (
                    <div key={i} className="aspect-video rounded-xl overflow-hidden shadow-sm bg-slate-100  cursor-zoom-in"
                         onClick={() => setSelectedImg(img)}>
                      <img 
                        src={thumbUrl(img)} 
                        alt={`${listing.title} gallery ${i}`} 
                        className="w-full h-full object-cover hover:scale-110 transition-transform duration-500"
                        loading="lazy"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Google Maps & OpenStreetMap Section */}
            {listing.latitude && listing.longitude && (
              <div className="bg-white rounded-2xl p-6 md:p-8 border border-slate-100 mb-8 shadow-sm">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-5 border-b pb-4" style={{ borderColor: 'var(--border)' }}>
                  <h3 className="text-lg font-bold flex items-center gap-2" style={{ color: 'var(--fg)' }}>
                    <i className="fa fa-map text-red-500"></i>
                    แผนที่และการเดินทาง
                  </h3>
                  <div className="flex items-center gap-1.5 p-1 rounded-xl text-xs font-semibold" style={{ background: 'var(--bg)' }}>
                    <button
                      onClick={() => setMapProvider('google')}
                      className={`px-3 py-1.5 rounded-lg transition-all ${mapProvider === 'google' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                    >
                      <i className="fa fa-google mr-1"></i> Google Maps
                    </button>
                    <button
                      onClick={() => setMapProvider('osm')}
                      className={`px-3 py-1.5 rounded-lg transition-all ${mapProvider === 'osm' ? 'bg-emerald-600 text-white shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                    >
                      <i className="fa fa-map-o mr-1"></i> OpenStreetMap
                    </button>
                  </div>
                </div>

                <div className="w-full aspect-video rounded-xl overflow-hidden shadow-inner border mb-4 bg-slate-50" style={{ borderColor: 'var(--border)' }}>
                  {mapProvider === 'google' ? (
                    <iframe
                      title="Google Maps"
                      width="100%"
                      height="100%"
                      frameBorder="0"
                      scrolling="no"
                      marginHeight={0}
                      marginWidth={0}
                      src={`https://maps.google.com/maps?q=${listing.latitude},${listing.longitude}&hl=th&z=15&output=embed`}
                      className="border-0 transition-opacity duration-300"
                    ></iframe>
                  ) : (
                    <iframe
                      title="OpenStreetMap"
                      width="100%"
                      height="100%"
                      frameBorder="0"
                      scrolling="no"
                      marginHeight={0}
                      marginWidth={0}
                      src={`https://www.openstreetmap.org/export/embed.html?bbox=${parseFloat(listing.longitude) - 0.005},${parseFloat(listing.latitude) - 0.005},${parseFloat(listing.longitude) + 0.005},${parseFloat(listing.latitude) + 0.005}&layer=mapnik&marker=${listing.latitude},${listing.longitude}`}
                      className="border-0 transition-opacity duration-300"
                    ></iframe>
                  )}
                </div>

                <div className="flex flex-col sm:flex-row gap-3">
                  <a
                    href={`https://www.google.com/maps/dir/?api=1&destination=${listing.latitude},${listing.longitude}`}
                    target="_blank"
                    rel="noreferrer"
                    className="flex-1 py-3 rounded-xl bg-red-500 hover:bg-red-600 text-white font-bold text-sm shadow-md shadow-red-500/20 transition-all flex items-center justify-center gap-2 text-center"
                  >
                    <i className="fa fa-location-arrow"></i>
                    นำทางด้วย Google Maps
                  </a>
                  {listing.tel && (
                    <a
                      href={`tel:${listing.tel.replace(/[^0-9+]/g, '')}`}
                      className="flex-1 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-md shadow-blue-500/20 transition-all flex items-center justify-center gap-2 text-center"
                    >
                      <i className="fa fa-phone"></i>
                      โทรติดต่อ: {listing.tel}
                    </a>
                  )}
                </div>
              </div>
            )}

            <div className="pt-6 border-t text-center" style={{ borderColor: 'var(--border)' }}>
              <p className="text-xs font-bold mb-4 uppercase tracking-widest" style={{ color: 'var(--muted)' }}>แชร์สถานที่นี้</p>
              <ShareButtons title={listing.title} />
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <div className="rounded-2xl border p-6 shadow-sm sticky top-24" style={{ background: 'var(--card)', borderColor: 'var(--border)' }}>
              <h3 className="font-bold mb-5 text-base border-b pb-3 ">ข้อมูลติดต่อ</h3>
              <div className="space-y-4">
                {listing.tel && (
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-blue-50  flex items-center justify-center text-blue-600 shrink-0">
                      <i className="fa fa-phone"></i>
                    </div>
                    <div className="flex flex-col min-w-0">
                      <span className="text-[10px] text-slate-400 uppercase font-bold">เบอร์โทรศัพท์</span>
                      <a href={`tel:${listing.tel.replace(/[^0-9+]/g, '')}`} className="text-sm font-semibold hover:text-blue-600 transition-colors truncate">
                        {listing.tel}
                      </a>
                    </div>
                  </div>
                )}
                
                {listing.hours && (
                  <div className="flex flex-col gap-2">
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-lg bg-amber-50 flex items-center justify-center text-amber-600 shrink-0">
                        <i className="fa fa-clock"></i>
                      </div>
                      <div className="flex flex-col">
                        <span className="text-[10px] text-slate-400 uppercase font-bold">วันและเวลาเปิดทำการ</span>
                        {isDaily ? (
                          <div className="flex flex-col gap-1 mt-0.5">
                            {dailySchedule ? (
                              <div className="flex flex-wrap items-center gap-1.5">
                                {openStatus && (
                                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${openStatus.status === 'open' ? 'bg-green-100 text-green-700 animate-pulse' : 'bg-red-100 text-red-700'}`}>
                                    {openStatus.label}
                                  </span>
                                )}
                                <span className="text-[10px] text-slate-400 font-medium">แยกตามวัน</span>
                              </div>
                            ) : (
                              <span className="text-xs text-amber-600 font-semibold flex items-center gap-1">
                                <i className="fa fa-exclamation-triangle"></i> ข้อมูลเวลาเปิดทำการไม่สมบูรณ์ (กรุณาแก้ไขและบันทึกใหม่)
                              </span>
                            )}
                          </div>
                        ) : (
                          <span className="text-sm font-semibold">{listing.hours}</span>
                        )}
                      </div>
                    </div>

                    {isDaily && dailySchedule && (
                      <div className="mt-1 ml-11 bg-slate-50 border border-slate-100 rounded-xl p-3 space-y-1.5 text-xs text-slate-600">
                        {[
                          { key: 'mon', label: 'วันจันทร์' },
                          { key: 'tue', label: 'วันอังคาร' },
                          { key: 'wed', label: 'วันพุธ' },
                          { key: 'thu', label: 'วันพฤหัสบดี' },
                          { key: 'fri', label: 'วันศุกร์' },
                          { key: 'sat', label: 'วันเสาร์' },
                          { key: 'sun', label: 'วันอาทิตย์' }
                        ].map((d) => {
                          const dayData = dailySchedule[d.key]
                          const daysMap = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat']
                          const now = new Date()
                          const utc = now.getTime() + (now.getTimezoneOffset() * 60000)
                          const thaiTime = new Date(utc + (3600000 * 7))
                          const isToday = daysMap[thaiTime.getDay()] === d.key

                          return (
                            <div key={d.key} className={`flex items-center justify-between py-0.5 px-1 ${isToday ? 'font-bold text-slate-900 bg-amber-100/50 rounded' : ''}`}>
                              <span className="flex items-center gap-1">
                                {isToday && <span className="w-1.5 h-1.5 bg-amber-500 rounded-full animate-ping"></span>}
                                {d.label}
                              </span>
                              <span>
                                {dayData && !dayData.closed ? `${dayData.open} - ${dayData.close}` : <span className="text-red-500 font-semibold">ปิดทำการ</span>}
                              </span>
                            </div>
                          )
                        })}
                      </div>
                    )}
                  </div>
                )}

                {listing.link && (
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-purple-50  flex items-center justify-center text-purple-600 shrink-0">
                      <i className="fa fa-globe"></i>
                    </div>
                    <div className="flex flex-col min-w-0">
                      <span className="text-[10px] text-slate-400 uppercase font-bold">เว็บไซต์ / เพจ</span>
                      <a href={listing.link.startsWith('http') ? listing.link : `https://${listing.link}`}
                         target="_blank" rel="noreferrer"
                         className="text-sm font-semibold hover:text-blue-600 transition-colors truncate">
                        เข้าสู่เว็บไซต์
                      </a>
                    </div>
                  </div>
                )}

                {listing.link_map && (
                  <div className="flex items-start gap-3 pt-2">
                    <div className="w-8 h-8 rounded-lg bg-red-50 flex items-center justify-center text-red-500 shrink-0">
                      <i className="fa fa-location-arrow"></i>
                    </div>
                    <div className="flex flex-col min-w-0">
                      <span className="text-[10px] text-slate-400 uppercase font-bold">พิกัดแผนที่</span>
                      <a href={listing.link_map} target="_blank" rel="noreferrer"
                         className="text-sm font-semibold hover:text-blue-600 transition-colors truncate text-red-600">
                        เปิด Google Maps
                      </a>
                    </div>
                  </div>
                )}

                <div className="flex items-start gap-3 pt-2">
                  <div className="w-8 h-8 rounded-lg bg-red-50  flex items-center justify-center text-red-500 shrink-0">
                    <i className="fa fa-map-marker"></i>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[10px] text-slate-400 uppercase font-bold">พื้นที่</span>
                    <span className="text-sm font-semibold">{listing.amphoe_name || 'จังหวัดอุตรดิตถ์'}</span>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="bg-blue-900 text-white rounded-2xl p-6 shadow-md overflow-hidden relative">
               <div className="relative z-10">
                 <h4 className="font-bold mb-2">ยินดีต้อนรับ</h4>
                 <p className="text-xs text-blue-100 leading-relaxed">ข้อมูลสถานที่ท่องเที่ยว ร้านอาหาร และที่พักในจังหวัดอุตรดิตถ์ ครบจบในที่เดียว</p>
               </div>
               <i className="fa fa-map absolute -right-4 -bottom-4 text-6xl text-white/10 -rotate-12"></i>
            </div>
          </div>
        </div>
      </div>

      {/* Lightbox Modal */}
      {selectedImg && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-4 md:p-12 animate-fade-in"
             onClick={() => setSelectedImg(null)}>
          <button className="absolute top-6 right-6 text-white text-3xl hover:text-red-400 transition-colors">
            <i className="fa fa-times"></i>
          </button>
          <img 
            src={postImageUrl(selectedImg)} 
            alt="Full view" 
            className="max-w-full max-h-full object-contain rounded-lg shadow-2xl animate-zoom-in"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
      
      <div className="h-10"></div>
    </>
  )
}

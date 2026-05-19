import { useState, useEffect, useRef } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import adminApi from '../adminApi'

interface Category { id: number; name: string }
interface Amphoe { id: number; name: string }

interface Props {
  id?: number
  onSuccess?: () => void
  onCancel?: () => void
}

function TinyMCEEditor({ value, onChange, placeholder }: { value: string; onChange: (val: string) => void; placeholder?: string }) {
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const editorRef = useRef<any>(null)
  const isUpdatingRef = useRef(false)

  useEffect(() => {
    const scriptId = 'tinymce-cdn'
    let script = document.getElementById(scriptId) as HTMLScriptElement

    const initEditor = () => {
      if (!textareaRef.current || typeof (window as any).tinymce === 'undefined') return

      (window as any).tinymce.init({
        target: textareaRef.current,
        height: 320,
        menubar: false,
        plugins: [
          'advlist', 'autolink', 'lists', 'link', 'image', 'charmap', 'preview',
          'anchor', 'searchreplace', 'visualblocks', 'code', 'fullscreen',
          'insertdatetime', 'table', 'wordcount'
        ],
        toolbar: 'undo redo | blocks | ' +
          'bold italic forecolor | alignleft aligncenter ' +
          'alignright alignjustify | bullist numlist outdent indent | ' +
          'removeformat | code',
        content_style: 'body { font-family:Inter,Helvetica,Arial,sans-serif; font-size:14px }',
        placeholder: placeholder || 'เขียนรายละเอียดที่นี่...',
        setup: (editor: any) => {
          editorRef.current = editor
          
          editor.on('change keyup undo redo', () => {
            const content = editor.getContent()
            isUpdatingRef.current = true
            onChange(content)
            setTimeout(() => {
              isUpdatingRef.current = false
            }, 0)
          })
        }
      })
    }

    if (!script) {
      script = document.createElement('script')
      script.id = scriptId
      script.src = 'https://cdn.jsdelivr.net/npm/tinymce@6.8.2/tinymce.min.js'
      script.onload = initEditor
      document.body.appendChild(script)
    } else {
      if ((window as any).tinymce) {
        initEditor()
      } else {
        script.addEventListener('load', initEditor)
      }
    }

    return () => {
      if (editorRef.current) {
        editorRef.current.destroy()
        editorRef.current = null
      }
    }
  }, [])

  useEffect(() => {
    if (editorRef.current && !isUpdatingRef.current) {
      try {
        const currentContent = editorRef.current.getContent()
        if (currentContent !== value) {
          editorRef.current.setContent(value || '')
        }
      } catch (e) {
        console.warn('TinyMCE setContent error (ignored for stability):', e)
      }
    }
  }, [value])

  return (
    <div className="border border-slate-200 rounded-lg overflow-hidden bg-white">
      <textarea ref={textareaRef} defaultValue={value} className="invisible" />
    </div>
  )
}

export default function ListingForm({ id, onSuccess, onCancel }: Props) {
  const qc = useQueryClient()
  const isEdit = !!id
  const [form, setForm] = useState<{
    post_title: string; post_slug: string; post_description: string; post_tel: string; post_link: string; post_hours: string;
    post_link_map: string; post_latitude: string; post_longitude: string;
    post_image: string; cat_id: number; amphoe_id: number;
    post_status: string; post_featured: string; post_type: string;
    gallery: string[];
  }>({
    post_title: '', post_slug: '', post_description: '', post_tel: '', post_link: '', post_hours: '',
    post_link_map: '', post_latitude: '', post_longitude: '',
    post_image: '', cat_id: 0, amphoe_id: 0,
    post_status: '1', post_featured: '0', post_type: '0',
    gallery: [],
  })
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')
  const [isDaily, setIsDaily] = useState(false)
  const [dailySchedule, setDailySchedule] = useState<Record<string, { open: string; close: string; closed: boolean }>>({
    mon: { open: '08:00', close: '17:00', closed: false },
    tue: { open: '08:00', close: '17:00', closed: false },
    wed: { open: '08:00', close: '17:00', closed: false },
    thu: { open: '08:00', close: '17:00', closed: false },
    fri: { open: '08:00', close: '17:00', closed: false },
    sat: { open: '08:00', close: '17:00', closed: true },
    sun: { open: '08:00', close: '17:00', closed: true },
  })

  const { data: cats } = useQuery<Category[]>({ queryKey: ['admin-cats'], queryFn: () => adminApi.get('/api/admin/categories.php').then(r => r.data) })
  const { data: amphoes } = useQuery<Amphoe[]>({ queryKey: ['admin-amphoes'], queryFn: () => adminApi.get('/api/admin/amphoes.php').then(r => r.data) })

  const { data: existing, isLoading: isFetching } = useQuery({
    queryKey: ['admin-listing', id],
    queryFn: () => adminApi.get(`/api/admin/listing.php?id=${id}`).then(r => r.data),
    enabled: isEdit,
  })

  const mapRef = useRef<any>(null)
  const markerRef = useRef<any>(null)
  const isUpdatingFromMap = useRef(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [suggestions, setSuggestions] = useState<any[]>([])
  const [searching, setSearching] = useState(false)
  const [generatingSlug, setGeneratingSlug] = useState(false)

  async function generateEnglishSlug() {
    const title = form.post_title.trim()
    if (!title) return
    setGeneratingSlug(true)
    try {
      const res = await fetch(`https://translate.googleapis.com/translate_a/single?client=gtx&sl=th&tl=en&dt=t&q=${encodeURIComponent(title)}`)
      const data = await res.json()
      const translatedText = data?.[0]?.[0]?.[0]
      if (translatedText) {
        const cleanSlug = translatedText
          .toLowerCase()
          .replace(/[^a-z0-9\s-]/g, '')
          .trim()
          .replace(/\s+/g, '-')
          .replace(/-+/g, '-')
          .replace(/^-+|-+$/g, '')
        setForm(f => ({ ...f, post_slug: cleanSlug }))
      } else {
        alert('ไม่สามารถดึงข้อมูลคำแปลภาษาอังกฤษได้')
      }
    } catch (e) {
      console.error(e)
      alert('เกิดข้อผิดพลาดขณะติดต่อระบบแปลภาษา')
    } finally {
      setGeneratingSlug(false)
    }
  }

  // 1. GPS Current Position
  function getCurrentLocation() {
    if (!navigator.geolocation) {
      alert('เบราว์เซอร์ของคุณไม่รองรับการระบุตำแหน่ง GPS')
      return
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude
        const lon = pos.coords.longitude
        isUpdatingFromMap.current = true
        setForm(f => ({ ...f, post_latitude: String(lat), post_longitude: String(lon) }))
        if (mapRef.current && markerRef.current) {
          mapRef.current.setView([lat, lon], 16)
          markerRef.current.setLatLng([lat, lon])
        }
      },
      () => {
        alert('ไม่สามารถดึงตำแหน่งพิกัด GPS ปัจจุบันได้')
      }
    )
  }

  // 2. Search locations on OpenStreetMap using Nominatim
  async function handleSearch() {
    if (!searchQuery.trim()) return
    setSearching(true)
    try {
      const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery)}&limit=5&countrycodes=th`)
      const data = await res.json()
      setSuggestions(data)
    } catch (e) {
      console.error(e)
    } finally {
      setSearching(false)
    }
  }

  function selectSuggestion(s: any) {
    const lat = parseFloat(s.lat)
    const lon = parseFloat(s.lon)
    isUpdatingFromMap.current = true
    setForm(f => ({ ...f, post_latitude: String(lat), post_longitude: String(lon) }))
    if (mapRef.current && markerRef.current) {
      mapRef.current.setView([lat, lon], 16)
      markerRef.current.setLatLng([lat, lon])
    }
    setSuggestions([])
    setSearchQuery(s.display_name)
  }

  // 3. Dynamic Leaflet loader and initiator
  useEffect(() => {
    if (isEdit && isFetching) return

    let active = true

    function initMap() {
      if (!active) return
      const L = (window as any).L
      if (!L) return

      // Fix default Leaflet icon assets
      delete L.Icon.Default.prototype._getIconUrl
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
        iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
        shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
      })

      const initLat = parseFloat(form.post_latitude) || 17.625345
      const initLon = parseFloat(form.post_longitude) || 100.098432
      const initZoom = parseFloat(form.post_latitude) && parseFloat(form.post_longitude) ? 15 : 12

      if (mapRef.current) {
        mapRef.current.remove()
        mapRef.current = null
      }

      // Safeguard that container DOM node actually exists before loading map
      const mapContainer = document.getElementById('admin-map')
      if (!mapContainer) return

      const map = L.map('admin-map').setView([initLat, initLon], initZoom)
      mapRef.current = map

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors'
      }).addTo(map)

      const marker = L.marker([initLat, initLon], { draggable: true }).addTo(map)
      markerRef.current = marker

      marker.on('dragend', () => {
        const position = marker.getLatLng()
        isUpdatingFromMap.current = true
        setForm(f => ({
          ...f,
          post_latitude: String(position.lat.toFixed(6)),
          post_longitude: String(position.lng.toFixed(6))
        }))
      })

      map.on('click', (e: any) => {
        const position = e.latlng
        marker.setLatLng(position)
        isUpdatingFromMap.current = true
        setForm(f => ({
          ...f,
          post_latitude: String(position.lat.toFixed(6)),
          post_longitude: String(position.lng.toFixed(6))
        }))
      })
    }

    if (!(window as any).L) {
      if (!document.getElementById('leaflet-css')) {
        const link = document.createElement('link')
        link.id = 'leaflet-css'
        link.rel = 'stylesheet'
        link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css'
        document.head.appendChild(link)
      }

      const script = document.createElement('script')
      script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js'
      script.onload = () => {
        initMap()
      }
      document.head.appendChild(script)
    } else {
      initMap()
    }

    return () => {
      active = false
      if (mapRef.current) {
        mapRef.current.remove()
        mapRef.current = null
      }
    }
  }, [isFetching]) // Wait until fetching completes in edit mode

  // Sync inputs to map marker updates (manual coordinate typing)
  useEffect(() => {
    if (isUpdatingFromMap.current) {
      isUpdatingFromMap.current = false
      return
    }
    const lat = parseFloat(form.post_latitude)
    const lon = parseFloat(form.post_longitude)
    if (!isNaN(lat) && !isNaN(lon) && mapRef.current && markerRef.current) {
      const currentLatLng = markerRef.current.getLatLng()
      if (Math.abs(currentLatLng.lat - lat) > 0.0001 || Math.abs(currentLatLng.lng - lon) > 0.0001) {
        markerRef.current.setLatLng([lat, lon])
        mapRef.current.setView([lat, lon])
      }
    }
  }, [form.post_latitude, form.post_longitude])


  useEffect(() => {
    if (existing) {
      let hoursRaw = existing.post_hours ?? ''
      if (hoursRaw.includes('&quot;') || hoursRaw.includes('&#34;')) {
        const txt = document.createElement('textarea')
        txt.innerHTML = hoursRaw
        hoursRaw = txt.value
      }
      let parsedDaily = false
      if (hoursRaw.startsWith('{"type":"daily"')) {
        try {
          const parsed = JSON.parse(hoursRaw)
          if (parsed.schedule) {
            setDailySchedule(parsed.schedule)
            setIsDaily(true)
            parsedDaily = true
          }
        } catch (e) {
          console.error(e)
        }
      }
      if (!parsedDaily) {
        setIsDaily(false)
      }
      setForm({
        post_title: existing.post_title ?? '',
        post_slug: existing.post_slug ?? '',
        post_description: existing.post_description ?? '',
        post_tel: existing.post_tel ?? '',
        post_link: existing.post_link ?? '',
        post_hours: hoursRaw,
        post_link_map: existing.post_link_map ?? '',
        post_latitude: existing.post_latitude ?? '',
        post_longitude: existing.post_longitude ?? '',
        post_image: existing.post_image ?? '',
        cat_id: existing.cat_id ?? 0,
        amphoe_id: existing.amphoe_id ?? 0,
        post_status: existing.post_status ?? '1',
        post_featured: existing.post_featured ?? '0',
        post_type: existing.post_type ?? '0',
        gallery: existing.gallery ?? [],
      })
    }
  }, [existing])

  const saveMut = useMutation({
    mutationFn: () => {
      const payload = {
        ...form,
        post_hours: isDaily
          ? JSON.stringify({ type: 'daily', schedule: dailySchedule })
          : form.post_hours
      }
      return isEdit
        ? adminApi.put(`/api/admin/listing.php?id=${id}`, payload)
        : adminApi.post('/api/admin/listings.php', payload)
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-listings'] })
      onSuccess?.()
    },
    onError: () => setError('บันทึกไม่สำเร็จ กรุณาลองใหม่'),
  })

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]; if (!file) return
    setUploading(true)
    const fd = new FormData(); fd.append('file', file); fd.append('type', 'listing')
    try {
      const res = await adminApi.post('/api/admin/upload.php', fd, { headers: { 'Content-Type': 'multipart/form-data' } })
      setForm(f => ({ ...f, post_image: res.data.filename }))
    } catch { setError('อัพโหลดรูปไม่สำเร็จ') }
    finally { setUploading(false) }
  }

  async function handleGalleryUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files; if (!files || files.length === 0) return
    setUploading(true)
    const newImgs: string[] = []
    try {
      for (let i = 0; i < files.length; i++) {
        const fd = new FormData(); fd.append('file', files[i]); fd.append('type', 'listing')
        const res = await adminApi.post('/api/admin/upload.php', fd, { headers: { 'Content-Type': 'multipart/form-data' } })
        newImgs.push(res.data.filename)
      }
      setForm(f => ({ ...f, gallery: [...f.gallery, ...newImgs] }))
    } catch { setError('อัพโหลดรูปแกลเลอรี่ไม่สำเร็จ') }
    finally { setUploading(false) }
  }

  const removeGalleryImage = (idx: number) => {
    setForm(f => ({ ...f, gallery: f.gallery.filter((_, i) => i !== idx) }))
  }

  const field = (k: keyof typeof form) => ({
    value: form[k] as string,
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
      setForm(f => ({ ...f, [k]: e.target.value })),
  })

  if (isEdit && isFetching) return <div className="py-10 text-center"><i className="fa fa-circle-o-notch fa-spin text-2xl text-blue-400"></i></div>

  return (
    <div className="space-y-5">
      {error && <div className="bg-red-100  border border-red-300  text-red-700  px-4 py-2.5 rounded-lg text-sm">{error}</div>}

      <div className="space-y-5">
        <div className="grid grid-cols-2 gap-4">
          <div className="col-span-1">
            <label className="block text-sm font-medium text-slate-700  mb-1.5">ชื่อสถานที่ *</label>
            <input type="text" {...field('post_title')} required placeholder="ชื่อสถานที่..."
              className="w-full px-3 py-2 rounded-lg border border-slate-200  bg-white  text-slate-800  text-sm outline-none focus:ring-2 focus:ring-blue-400" />
          </div>
          <div className="col-span-1">
            <label className="block text-sm font-medium text-slate-700 mb-1.5 flex items-center justify-between">
              <span>Slug (URL สำหรับแชร์)</span>
              <button
                type="button"
                onClick={generateEnglishSlug}
                disabled={generatingSlug || !form.post_title.trim()}
                className="text-xs font-bold text-blue-600 hover:text-blue-500 disabled:opacity-40 flex items-center gap-1 transition-all"
                title="แปลและสร้าง Slug ภาษาอังกฤษจากชื่อสถานที่อัตโนมัติ"
              >
                {generatingSlug ? (
                  <>
                    <i className="fa fa-circle-o-notch fa-spin"></i> กำลังแปล...
                  </>
                ) : (
                  <>
                    <i className="fa fa-language"></i> สร้างภาษาอังกฤษ
                  </>
                )}
              </button>
            </label>
            <input
              type="text"
              {...field('post_slug')}
              placeholder="wat-phraya-pan-daen (หรือว่างไว้เพื่อสร้างตามชื่อจริง)"
              className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-slate-800 text-sm outline-none focus:ring-2 focus:ring-blue-400"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700  mb-1.5">หมวดหมู่</label>
            <select {...field('cat_id')} className="w-full px-3 py-2 rounded-lg border border-slate-200  bg-white  text-slate-800  text-sm outline-none focus:ring-2 focus:ring-blue-400">
              <option value={0}>เลือกหมวดหมู่</option>
              {cats?.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700  mb-1.5">อำเภอ</label>
            <select {...field('amphoe_id')} className="w-full px-3 py-2 rounded-lg border border-slate-200  bg-white  text-slate-800  text-sm outline-none focus:ring-2 focus:ring-blue-400">
              <option value={0}>เลือกอำเภอ</option>
              {amphoes?.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700  mb-1.5">รายละเอียด</label>
          <TinyMCEEditor
            value={form.post_description}
            onChange={(val) => setForm(f => ({ ...f, post_description: val }))}
            placeholder="รายละเอียดสถานที่..."
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700  mb-1.5">เบอร์โทร</label>
            <input type="text" {...field('post_tel')} placeholder="055-xxx-xxx"
              className="w-full px-3 py-2 rounded-lg border border-slate-200  bg-white  text-slate-800  text-sm outline-none focus:ring-2 focus:ring-blue-400" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700  mb-1.5">เว็บไซต์</label>
            <input type="url" {...field('post_link')} placeholder="https://..."
              className="w-full px-3 py-2 rounded-lg border border-slate-200  bg-white  text-slate-800  text-sm outline-none focus:ring-2 focus:ring-blue-400" />
          </div>
        </div>

        <div className="border-t pt-4 my-2" style={{ borderColor: 'var(--border)' }}>
          <h4 className="text-sm font-bold mb-3 flex items-center gap-2" style={{ color: 'var(--fg)' }}>
            <i className="fa fa-map-marker text-red-500"></i>
            ข้อมูลแผนที่และการเดินทาง (OpenStreetMap Picker)
          </h4>
          <div className="space-y-4">
            {/* Search location bar */}
            <div className="relative">
              <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--fg)' }}>ค้นหาตำแหน่งบนแผนที่</label>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <i className="fa fa-search absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs"></i>
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    onKeyDown={e => {
                      if (e.key === 'Enter') {
                        e.preventDefault()
                        handleSearch()
                      }
                    }}
                    placeholder="พิมพ์ชื่อสถานที่ท่องเที่ยว, อำเภอ, ร้านค้า เพื่อค้นหาบนแผนที่..."
                    className="w-full pl-9 pr-4 py-2 rounded-lg border text-sm outline-none focus:ring-2 focus:ring-blue-400"
                    style={{ background: 'var(--bg)', borderColor: 'var(--border)', color: 'var(--fg)' }}
                  />
                </div>
                <button
                  type="button"
                  onClick={handleSearch}
                  disabled={searching}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 shrink-0"
                >
                  {searching ? <i className="fa fa-circle-o-notch fa-spin"></i> : <i className="fa fa-search"></i>}
                  ค้นหา
                </button>
                <button
                  type="button"
                  onClick={getCurrentLocation}
                  title="ใช้ตำแหน่งปัจจุบันของฉัน (GPS)"
                  className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg border transition-all shrink-0"
                  style={{ borderColor: 'var(--border)' }}
                >
                  <i className="fa fa-crosshairs text-sm"></i>
                </button>
              </div>

              {/* Autocomplete suggestions dropdown */}
              {suggestions.length > 0 && (
                <div className="absolute left-0 right-0 mt-1.5 bg-white border rounded-xl shadow-xl z-[999] max-h-56 overflow-y-auto divide-y text-sm">
                  {suggestions.map((s, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => selectSuggestion(s)}
                      className="w-full text-left px-4 py-2.5 hover:bg-slate-50 transition-colors text-slate-700 truncate block"
                    >
                      <i className="fa fa-map-pin text-red-500 mr-2 shrink-0"></i>
                      {s.display_name}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Interactive Leaflet Map Div */}
            <div className="relative">
              <div
                id="admin-map"
                className="w-full h-64 rounded-xl border z-10 shadow-inner"
                style={{ borderColor: 'var(--border)' }}
              ></div>
              <div className="absolute bottom-2 left-2 bg-black/70 text-white text-[10px] px-2.5 py-1 rounded-lg z-20 pointer-events-none flex items-center gap-1.5 font-medium">
                <i className="fa fa-info-circle text-blue-400"></i>
                คลิกจุดบนแผนที่ หรือลากหมุดสีน้ำเงินเพื่ออัปเดตพิกัดแบบ Real-time
              </div>
            </div>


            {/* Latitude & Longitude inputs */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--fg)' }}>ละติจูด (Latitude)</label>
                <input type="text" {...field('post_latitude')} placeholder="ตัวอย่าง: 17.625345"
                  className="w-full px-3 py-2 rounded-lg border text-sm outline-none focus:ring-2 focus:ring-blue-400"
                  style={{ background: 'var(--bg)', borderColor: 'var(--border)', color: 'var(--fg)' }} />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--fg)' }}>ลองจิจูด (Longitude)</label>
                <input type="text" {...field('post_longitude')} placeholder="ตัวอย่าง: 100.098432"
                  className="w-full px-3 py-2 rounded-lg border text-sm outline-none focus:ring-2 focus:ring-blue-400"
                  style={{ background: 'var(--bg)', borderColor: 'var(--border)', color: 'var(--fg)' }} />
              </div>
            </div>
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-sm font-medium text-slate-700">วันและเวลาเปิด-ปิด</label>
            <button
              type="button"
              onClick={() => setIsDaily(!isDaily)}
              className="text-xs font-bold text-blue-600 hover:text-blue-500 flex items-center gap-1 transition-all"
            >
              <i className={isDaily ? "fa fa-toggle-on text-base text-blue-600" : "fa fa-toggle-off text-base text-slate-400"}></i>
              {isDaily ? 'สลับเป็นแบบข้อความทั่วไป' : 'สลับเป็นระบุละเอียดรายวัน'}
            </button>
          </div>

          {isDaily ? (
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 space-y-3">
              <div className="text-[11px] text-slate-400 font-medium mb-1 flex items-center gap-1.5">
                <i className="fa fa-info-circle text-blue-500"></i>
                ระบุเวลาเปิด-ปิดแยกรายวัน หรือเลือกปิดทำการเฉพาะบางวันได้ตามต้องการ
              </div>
              <div className="space-y-2">
                {[
                  { key: 'mon', label: 'วันจันทร์' },
                  { key: 'tue', label: 'วันอังคาร' },
                  { key: 'wed', label: 'วันพุธ' },
                  { key: 'thu', label: 'วันพฤหัสบดี' },
                  { key: 'fri', label: 'วันศุกร์' },
                  { key: 'sat', label: 'วันเสาร์' },
                  { key: 'sun', label: 'วันอาทิตย์' }
                ].map((d) => {
                  const dayData = dailySchedule[d.key] || { open: '08:00', close: '17:00', closed: false }
                  return (
                    <div key={d.key} className="flex items-center justify-between gap-3 bg-white p-2.5 rounded-lg border border-slate-100 shadow-sm">
                      <div className="flex items-center gap-2.5 min-w-[100px]">
                        <input
                          type="checkbox"
                          id={`closed-${d.key}`}
                          checked={!dayData.closed}
                          onChange={(e) => {
                            setDailySchedule(prev => ({
                              ...prev,
                              [d.key]: { ...prev[d.key], closed: !e.target.checked }
                            }))
                          }}
                          className="w-4 h-4 text-blue-600 border-slate-300 rounded focus:ring-blue-500"
                        />
                        <label htmlFor={`closed-${d.key}`} className={`text-xs font-semibold ${dayData.closed ? 'text-slate-400 line-through' : 'text-slate-700'}`}>
                          {d.label}
                        </label>
                      </div>

                      <div className="flex items-center gap-2">
                        {dayData.closed ? (
                          <span className="text-xs font-bold text-red-500 bg-red-50 px-2.5 py-1 rounded-md">ปิดทำการ</span>
                        ) : (
                          <div className="flex items-center gap-1.5">
                            <input
                              type="time"
                              value={dayData.open}
                              onChange={(e) => {
                                setDailySchedule(prev => ({
                                  ...prev,
                                  [d.key]: { ...prev[d.key], open: e.target.value }
                                }))
                              }}
                              className="px-2 py-1 rounded border border-slate-200 text-xs bg-white outline-none focus:ring-1 focus:ring-blue-400"
                            />
                            <span className="text-[10px] text-slate-400">ถึง</span>
                            <input
                              type="time"
                              value={dayData.close}
                              onChange={(e) => {
                                setDailySchedule(prev => ({
                                  ...prev,
                                  [d.key]: { ...prev[d.key], close: e.target.value }
                                }))
                              }}
                              className="px-2 py-1 rounded border border-slate-200 text-xs bg-white outline-none focus:ring-1 focus:ring-blue-400"
                            />
                          </div>
                        )}

                        {!dayData.closed && (
                          <button
                            type="button"
                            onClick={() => {
                              const openTime = dayData.open
                              const closeTime = dayData.close
                              setDailySchedule(prev => {
                                const next = { ...prev }
                                Object.keys(next).forEach(k => {
                                  if (!next[k].closed) {
                                    next[k] = { ...next[k], open: openTime, close: closeTime }
                                  }
                                })
                                return next
                              })
                            }}
                            title="คัดลอกเวลาเปิด-ปิดนี้ไปยังทุกวันที่เปิดทำการ"
                            className="p-1 text-slate-400 hover:text-blue-600 rounded hover:bg-slate-50 transition-colors"
                          >
                            <i className="fa fa-clone text-[10px]"></i>
                          </button>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              <div className="relative">
                <i className="fa fa-clock-o absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm"></i>
                <input
                  type="text"
                  {...field('post_hours')}
                  placeholder="ระบุวันและเวลา เช่น เปิดทุกวัน 08:00 - 17:00, หยุดวันจันทร์"
                  className="w-full pl-9 pr-4 py-2 rounded-lg border border-slate-200 bg-white text-slate-800 text-sm outline-none focus:ring-2 focus:ring-blue-400"
                />
              </div>
              
              <div className="flex flex-wrap gap-1.5 mt-1">
                <button
                  type="button"
                  onClick={() => setForm(f => ({ ...f, post_hours: 'เปิดทุกวัน 08:00 - 18:00' }))}
                  className="px-2.5 py-1.5 text-xs bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition-colors font-medium"
                >
                  เปิดทุกวัน (08:00-18:00)
                </button>
                <button
                  type="button"
                  onClick={() => setForm(f => ({ ...f, post_hours: 'เปิดทุกวัน 24 ชั่วโมง' }))}
                  className="px-2.5 py-1.5 text-xs bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition-colors font-medium"
                >
                  เปิดทุกวัน 24 ชม.
                </button>
                <button
                  type="button"
                  onClick={() => setForm(f => ({ ...f, post_hours: 'จันทร์ - ศุกร์ 08:30 - 16:30' }))}
                  className="px-2.5 py-1.5 text-xs bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition-colors font-medium"
                >
                  จ.-ศ. (08:30-16:30)
                </button>
                <button
                  type="button"
                  onClick={() => setForm(f => ({ ...f, post_hours: 'เสาร์ - อาทิตย์ 09:00 - 18:00' }))}
                  className="px-2.5 py-1.5 text-xs bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition-colors font-medium"
                >
                  ส.-อา. (09:00-18:00)
                </button>
                <button
                  type="button"
                  onClick={() => setForm(f => ({ ...f, post_hours: '' }))}
                  className="px-2.5 py-1.5 text-xs bg-red-50 hover:bg-red-100 text-red-600 rounded-lg transition-colors font-medium"
                >
                  ล้างข้อมูล
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Main Image upload */}
        <div>
          <label className="block text-sm font-medium text-slate-700  mb-1.5">รูปหน้าปก (Main Image)</label>
          <div className="flex items-start gap-4">
            {form.post_image && (
              <img src={`/postImage/${form.post_image}`} alt="preview" className="w-32 h-24 object-cover rounded-xl shadow-sm" />
            )}
            <div className="flex-1">
              <label className="flex flex-col items-center justify-center h-24 rounded-xl border-2 border-dashed border-slate-200  hover:border-blue-400  transition-colors cursor-pointer text-slate-400">
                <i className="fa fa-cloud-upload text-xl mb-1"></i>
                <span className="text-xs">คลิกเพื่อเปลี่ยนรูป</span>
                <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" disabled={uploading} />
              </label>
              {uploading && <p className="mt-1 text-[10px] text-slate-400 animate-pulse text-center">กำลังอัพโหลด...</p>}
            </div>
          </div>
        </div>

        {/* Gallery upload */}
        <div>
          <label className="block text-sm font-medium text-slate-700  mb-2.5">ภาพแกลเลอรี่เพิ่มเติม (Gallery)</label>
          <div className="grid grid-cols-4 gap-3">
            {form.gallery.map((img, idx) => (
              <div key={idx} className="relative aspect-video group">
                <img src={`/postImage/${img}`} alt="gallery" className="w-full h-full object-cover rounded-lg shadow-sm" />
                <button 
                  type="button"
                  onClick={() => removeGalleryImage(idx)}
                  className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-red-500 text-white flex items-center justify-center text-[10px] shadow-lg opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <i className="fa fa-times"></i>
                </button>
              </div>
            ))}
            <label className="flex flex-col items-center justify-center aspect-video rounded-lg border border-dashed border-slate-200  hover:border-blue-400  transition-colors cursor-pointer text-slate-400 bg-slate-50 ">
              <i className="fa fa-plus text-sm mb-0.5"></i>
              <span className="text-[10px]">เพิ่มรูป</span>
              <input type="file" multiple accept="image/*" onChange={handleGalleryUpload} className="hidden" disabled={uploading} />
            </label>
          </div>
        </div>

        {/* Options */}
        <div className="flex flex-wrap gap-4 pt-2">
          <div className="flex-1 min-w-[120px]">
            <label className="block text-[11px] font-medium text-slate-500  mb-1 ml-1">สถานะ</label>
            <select {...field('post_status')} className="w-full px-3 py-2 rounded-lg border border-slate-200  bg-white  text-slate-800  text-sm outline-none focus:ring-2 focus:ring-blue-400">
              <option value="1">Active</option>
              <option value="0">Inactive</option>
            </select>
          </div>
          <div className="flex-1 min-w-[120px]">
            <label className="block text-[11px] font-medium text-slate-500  mb-1 ml-1">Featured</label>
            <select {...field('post_featured')} className="w-full px-3 py-2 rounded-lg border border-slate-200  bg-white  text-slate-800  text-sm outline-none focus:ring-2 focus:ring-blue-400">
              <option value="0">ปกติ</option>
              <option value="1">Featured ★</option>
            </select>
          </div>
          <div className="flex-1 min-w-[120px]">
            <label className="block text-[11px] font-medium text-slate-500  mb-1 ml-1">ประเภท</label>
            <select {...field('post_type')} className="w-full px-3 py-2 rounded-lg border border-slate-200  bg-white  text-slate-800  text-sm outline-none focus:ring-2 focus:ring-blue-400">
              <option value="0">ทั่วไป</option>
              <option value="1">Official ✓</option>
            </select>
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-4 border-t ">
          <button type="button" onClick={onCancel}
            className="px-4 py-2 rounded-xl border border-slate-200  text-slate-700  text-sm font-medium hover:bg-slate-50  transition-colors">
            ยกเลิก
          </button>
          <button onClick={() => saveMut.mutate()} disabled={saveMut.isPending}
            className="px-6 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-bold shadow-lg shadow-blue-500/30 transition-all active:scale-95 disabled:opacity-60">
            {saveMut.isPending ? <><i className="fa fa-circle-o-notch fa-spin mr-1"></i>กำลังบันทึก...</> : 'บันทึกข้อมูล'}
          </button>
        </div>
      </div>
    </div>
  )
}

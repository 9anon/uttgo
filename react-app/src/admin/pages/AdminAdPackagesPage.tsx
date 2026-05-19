import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import adminApi from '../adminApi'
import Modal from '../components/Modal'

interface AdPackage {
  id: number
  name: string
  description: string
  price: number
  duration_value: number
  duration_unit: 'day' | 'month'
  options: string[]
  status: number
}

interface AdOrder {
  id: number
  user_id: number
  user_name: string
  user_email: string
  user_phone: string
  package_id: number
  package_name: string
  price: number
  duration_value: number
  duration_unit: 'day' | 'month'
  options: string[]
  slip_image: string
  target_name: string
  status: 'pending' | 'approved' | 'rejected'
  created_at: string
  approved_at: string | null
  expires_at: string | null
}

const ALL_OPTIONS = [
  { key: 'pin', label: 'ปักหมุดแนะนำสถานที่ (Pin Featured)', icon: 'fa-star', desc: 'สถานที่ของคุณจะอยู่อันดับต้น ๆ ในผลการค้นหาและมีตราสัญลักษณ์แนะนำรูปดาวสีทอง' },
  { key: 'banner', label: 'เพิ่มแบนเนอร์โฆษณา (Ad Banner placement)', icon: 'fa-image', desc: 'สามารถอัปโหลดแบนเนอร์ภาพโฆษณาขนาดใหญ่แสดงผลตรงกลางหน้าหลัก UTTGO' },
  { key: 'stats', label: 'ดูสถิติวิเคราะห์คนเข้าชม (Views Stats)', icon: 'fa-line-chart', desc: 'สามารถดูแดชบอร์ดสรุปยอดจำนวนคนเข้าดูสถิติและกราฟจำนวนผู้เข้าชมสถานที่ของคุณ' }
]

export default function AdminAdPackagesPage() {
  const qc = useQueryClient()
  const [activeTab, setActiveTab] = useState<'packages' | 'orders'>('packages')

  // Modals state
  const [isAddOpen, setIsAddOpen] = useState(false)
  const [editingPackage, setEditingPackage] = useState<AdPackage | null>(null)
  const [deletingId, setDeletingId] = useState<number | null>(null)
  const [previewImage, setPreviewImage] = useState<string | null>(null)

  // Form states
  const [form, setForm] = useState({
    name: '',
    description: '',
    price: 0,
    duration_value: 30,
    duration_unit: 'day' as 'day' | 'month',
    options: [] as string[],
    status: 1
  })
  const [error, setError] = useState('')

  // Query packages
  const { data: packages, isLoading: packsLoading } = useQuery<AdPackage[]>({
    queryKey: ['admin-ad-packages'],
    queryFn: () => adminApi.get('/api/admin/ad_packages.php').then(r => r.data)
  })

  // Query orders
  const { data: orders, isLoading: ordersLoading } = useQuery<AdOrder[]>({
    queryKey: ['admin-ad-orders'],
    queryFn: () => adminApi.get('/api/admin/orders.php').then(r => r.data)
  })

  const pendingCount = orders?.filter(o => o.status === 'pending').length || 0

  // Mutations
  const saveMut = useMutation({
    mutationFn: (body: typeof form & { id?: number }) => adminApi.post('/api/admin/ad_packages.php', body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-ad-packages'] })
      setIsAddOpen(false)
      setEditingPackage(null)
      resetForm()
    },
    onError: (err: any) => {
      setError(err?.response?.data?.error || 'เกิดข้อผิดพลาดในการบันทึกข้อมูล')
    }
  })

  const deleteMut = useMutation({
    mutationFn: (id: number) => adminApi.post('/api/admin/ad_package_delete.php', { id }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-ad-packages'] })
      setDeletingId(null)
    }
  })

  const updateOrderStatusMut = useMutation({
    mutationFn: ({ id, status }: { id: number; status: 'approved' | 'rejected' }) => 
      adminApi.put('/api/admin/orders.php', { id, status }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-ad-orders'] })
    },
    onError: (err: any) => {
      alert(err?.response?.data?.error || 'การเปลี่ยนสถานะล้มเหลว')
    }
  })

  function resetForm() {
    setForm({
      name: '',
      description: '',
      price: 0,
      duration_value: 30,
      duration_unit: 'day',
      options: [],
      status: 1
    })
    setError('')
  }

  function handleAddOpen() {
    resetForm()
    setIsAddOpen(true)
  }

  function handleEditOpen(p: AdPackage) {
    setError('')
    setEditingPackage(p)
    setForm({
      name: p.name,
      description: p.description,
      price: p.price,
      duration_value: p.duration_value,
      duration_unit: p.duration_unit,
      options: p.options || [],
      status: p.status
    })
  }

  function handleOptionToggle(key: string) {
    setForm(prev => {
      const exist = prev.options.includes(key)
      return {
        ...prev,
        options: exist ? prev.options.filter(o => o !== key) : [...prev.options, key]
      }
    })
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.name.trim()) return setError('กรุณากรอกชื่อแพ็กเกจ')
    
    saveMut.mutate({
      ...form,
      id: editingPackage?.id
    })
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">จัดการแพ็กเกจและการซื้อโฆษณา</h1>
          <p className="text-sm text-slate-500 mt-1">บริหารจัดการแพ็กเกจของระบบ พร้อมระบบอนุมัติหลักฐานสลิปโอนเงินค่าโฆษณาจากสมาชิก</p>
        </div>
        {activeTab === 'packages' && (
          <button
            onClick={handleAddOpen}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-900 hover:bg-blue-800 text-white font-semibold text-sm transition-all shadow-sm active:scale-95 self-start"
          >
            <i className="fas fa-plus"></i>
            เพิ่มแพ็กเกจใหม่
          </button>
        )}
      </div>

      {/* Tabs Menu */}
      <div className="border-b border-slate-200">
        <nav className="flex gap-6" aria-label="Tabs">
          <button
            onClick={() => setActiveTab('packages')}
            className={`py-3 px-1 border-b-2 font-bold text-sm transition-all flex items-center gap-2 ${
              activeTab === 'packages'
                ? 'border-blue-900 text-blue-900'
                : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
            }`}
          >
            <i className="fas fa-boxes"></i>
            แพ็กเกจโฆษณาทั้งหมด
          </button>
          <button
            onClick={() => setActiveTab('orders')}
            className={`py-3 px-1 border-b-2 font-bold text-sm transition-all flex items-center gap-2 relative ${
              activeTab === 'orders'
                ? 'border-blue-900 text-blue-900'
                : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
            }`}
          >
            <i className="fas fa-receipt"></i>
            คำสั่งซื้อและสลิปโอนเงิน
            {pendingCount > 0 && (
              <span className="inline-flex items-center justify-center w-5 h-5 text-[10px] font-bold leading-none text-white bg-amber-500 rounded-full animate-pulse">
                {pendingCount}
              </span>
            )}
          </button>
        </nav>
      </div>

      {/* Packages Tab */}
      {activeTab === 'packages' && (
        packsLoading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-3 text-slate-400">
            <i className="fas fa-spinner fa-spin text-3xl"></i>
            <span className="text-sm">กำลังโหลดข้อมูล...</span>
          </div>
        ) : !packages || packages.length === 0 ? (
          <div className="text-center py-20 bg-slate-50 border-2 border-dashed border-slate-200 rounded-2xl p-10">
            <i className="fas fa-box-open text-4xl text-slate-300 mb-3 block"></i>
            <p className="text-slate-500 font-medium">ยังไม่มีแพ็กเกจโฆษณาในระบบ</p>
            <button onClick={handleAddOpen} className="mt-3 text-blue-600 hover:text-blue-700 font-semibold text-sm">
              เพิ่มแพ็กเกจแรกของคุณตอนนี้
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {packages.map(p => (
              <div
                key={p.id}
                className={`relative bg-white rounded-2xl border p-6 flex flex-col justify-between shadow-sm transition-all hover:shadow-md ${p.status === 0 ? 'opacity-70 bg-slate-50/50' : ''}`}
              >
                <div>
                  {/* Package Header */}
                  <div className="flex justify-between items-start gap-4 mb-4">
                    <h3 className="font-bold text-lg text-slate-800 leading-snug line-clamp-1">{p.name}</h3>
                    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold ${p.status === 1 ? 'bg-green-50 text-green-700' : 'bg-slate-100 text-slate-500'}`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${p.status === 1 ? 'bg-green-500' : 'bg-slate-400'}`}></span>
                      {p.status === 1 ? 'ใช้งานอยู่' : 'ปิดใช้งาน'}
                    </span>
                  </div>

                  <p className="text-xs text-slate-500 line-clamp-2 mb-4 min-h-[2rem]">{p.description || 'ไม่มีรายละเอียดเพิ่มเติม'}</p>

                  {/* Price and duration */}
                  <div className="bg-slate-50 border rounded-xl p-3 mb-4 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] text-slate-400 font-bold block uppercase">ค่าบริการ</span>
                      <span className="text-lg font-black text-slate-900">{p.price.toLocaleString()} <span className="text-xs font-semibold">THB</span></span>
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] text-slate-400 font-bold block uppercase">อายุการใช้งาน</span>
                      <span className="text-sm font-bold text-slate-700">
                        {p.duration_value} {p.duration_unit === 'day' ? 'วัน' : 'เดือน'}
                      </span>
                    </div>
                  </div>

                  {/* Options List */}
                  <div className="space-y-2 mb-6">
                    <span className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider mb-2">สิทธิ์พิเศษในแพ็กเกจ</span>
                    {p.options && p.options.length > 0 ? (
                      p.options.map(opt => {
                        const item = ALL_OPTIONS.find(o => o.key === opt)
                        if (!item) return null
                        return (
                          <div key={opt} className="flex items-center gap-2.5 px-3 py-2 rounded-xl bg-slate-50 border text-xs">
                            <i className={`fas ${item.icon} text-amber-500 w-4 text-center`}></i>
                            <span className="font-semibold text-slate-700">{item.label}</span>
                          </div>
                        )
                      })
                    ) : (
                      <p className="text-xs text-slate-400 italic">ไม่มีตัวเลือกสิทธิ์พิเศษในแพ็กเกจนี้</p>
                    )}
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-2 pt-4 border-t border-slate-100">
                  <button
                    onClick={() => handleEditOpen(p)}
                    className="flex-1 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold text-xs transition active:scale-95 flex items-center justify-center gap-1.5"
                  >
                    <i className="fas fa-edit"></i> แก้ไข
                  </button>
                  <button
                    onClick={() => setDeletingId(p.id)}
                    className="px-3.5 py-2 rounded-xl border border-red-100 hover:bg-red-50 text-red-600 font-semibold text-xs transition active:scale-95 flex items-center justify-center"
                    title="ลบแพ็กเกจ"
                  >
                    <i className="fas fa-trash-alt"></i>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )
      )}

      {/* Orders Tab */}
      {activeTab === 'orders' && (
        ordersLoading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-3 text-slate-400">
            <i className="fas fa-spinner fa-spin text-3xl"></i>
            <span className="text-sm">กำลังโหลดข้อมูลใบสั่งซื้อ...</span>
          </div>
        ) : !orders || orders.length === 0 ? (
          <div className="text-center py-20 bg-slate-50 border-2 border-dashed border-slate-200 rounded-2xl p-10">
            <i className="fas fa-file-invoice text-4xl text-slate-300 mb-3 block"></i>
            <p className="text-slate-500 font-medium">ยังไม่มีรายการสั่งซื้อโฆษณาเข้ามาในขณะนี้</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6">
            {orders.map(order => (
              <div 
                key={order.id} 
                className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden flex flex-col md:flex-row gap-6 p-6"
              >
                {/* Slip image container */}
                <div className="w-full md:w-48 shrink-0 flex flex-col gap-2">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">สลิปหลักฐานโอนเงิน</span>
                  <div 
                    onClick={() => setPreviewImage(order.slip_image)}
                    className="aspect-[3/4] bg-slate-100 border border-slate-200 rounded-xl overflow-hidden cursor-zoom-in relative group shadow-sm flex items-center justify-center"
                  >
                    <img 
                      src={`https://www.uttgo.com/slipImage/${order.slip_image}`} 
                      alt="Slip Transfer" 
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-xs font-bold gap-1">
                      <i className="fas fa-search-plus"></i> ขยายสลิป
                    </div>
                  </div>
                </div>

                {/* Details Column */}
                <div className="flex-1 flex flex-col justify-between">
                  <div>
                    {/* Header */}
                    <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
                      <div>
                        <span className="text-[10px] font-mono bg-blue-50 text-blue-700 px-2 py-0.5 rounded-md font-bold mb-1.5 inline-block">
                          ORDER ID: #{order.id}
                        </span>
                        <h3 className="font-extrabold text-lg text-slate-800 flex items-center gap-2">
                          {order.package_name}
                          <span className="text-sm font-semibold text-emerald-600">({order.price.toLocaleString()} THB)</span>
                        </h3>
                      </div>
                      <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold ${
                        order.status === 'approved' 
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                          : order.status === 'rejected'
                          ? 'bg-red-50 text-red-700 border border-red-100'
                          : 'bg-amber-50 text-amber-700 border border-amber-100 animate-pulse'
                      }`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${
                          order.status === 'approved' ? 'bg-emerald-500' : order.status === 'rejected' ? 'bg-red-500' : 'bg-amber-500'
                        }`}></span>
                        {order.status === 'approved' ? 'อนุมัติแล้ว' : order.status === 'rejected' ? 'ไม่อนุมัติ' : 'รอการตรวจสอบ'}
                      </span>
                    </div>

                    {/* Meta Fields */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-xs mb-4">
                      <div>
                        <span className="text-slate-400 font-bold">ผู้ซื้อโฆษณา:</span> <span className="font-semibold text-slate-700">{order.user_name}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 font-bold">อีเมลผู้ซื้อ:</span> <span className="font-mono text-slate-700">{order.user_email}</span>
                      </div>
                      {order.user_phone && (
                        <div>
                          <span className="text-slate-400 font-bold">เบอร์โทรศัพท์:</span> <span className="font-semibold text-slate-700">{order.user_phone}</span>
                        </div>
                      )}
                      <div>
                        <span className="text-slate-400 font-bold">วันที่ซื้อ:</span> <span className="font-semibold text-slate-700">{new Date(order.created_at).toLocaleString('th-TH')}</span>
                      </div>
                      <div className="sm:col-span-2 bg-blue-50/50 border border-blue-100/60 rounded-xl p-3 mt-2 flex items-start gap-2">
                        <i className="fas fa-store text-blue-600 mt-0.5"></i>
                        <div>
                          <span className="text-slate-500 font-bold block text-[10px] uppercase">ร้านค้า/สถานที่ที่ต้องการโปรโมท:</span>
                          <span className="font-extrabold text-sm text-blue-900">{order.target_name}</span>
                        </div>
                      </div>
                    </div>

                    {/* Expiration Details */}
                    {order.status === 'approved' && order.expires_at && (
                      <div className="bg-emerald-50/60 border border-emerald-100 rounded-xl p-3 text-xs text-emerald-800 flex items-center justify-between">
                        <span>
                          <i className="fas fa-calendar-check mr-1.5"></i> ได้รับสิทธิ์ {order.duration_value} {order.duration_unit === 'day' ? 'วัน' : 'เดือน'}
                        </span>
                        <span className="font-bold">
                          วันหมดอายุ: {new Date(order.expires_at).toLocaleDateString('th-TH')}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Actions buttons */}
                  {order.status === 'pending' && (
                    <div className="flex gap-3 pt-4 border-t border-slate-100 mt-4">
                      <button
                        onClick={() => {
                          if (confirm(`คุณแน่ใจว่าต้องการ "อนุมัติ" แพ็กเกจโฆษณานี้และเปิดใช้งานให้กับคุณ ${order.user_name} ?`)) {
                            updateOrderStatusMut.mutate({ id: order.id, status: 'approved' })
                          }
                        }}
                        className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-sm shadow-emerald-500/10 transition active:scale-95 flex items-center justify-center gap-1.5"
                      >
                        <i className="fas fa-check-circle"></i> ตรวจสอบผ่าน (อนุมัติสิทธิ์)
                      </button>
                      <button
                        onClick={() => {
                          if (confirm(`คุณแน่ใจว่าต้องการปฏิเสธคำสั่งซื้อ #{order.id} นี้ใช่หรือไม่ ?`)) {
                            updateOrderStatusMut.mutate({ id: order.id, status: 'rejected' })
                          }
                        }}
                        className="px-5 py-2.5 rounded-xl border border-red-200 hover:bg-red-50 text-red-600 font-bold text-xs transition active:scale-95 flex items-center justify-center gap-1.5"
                      >
                        <i className="fas fa-times-circle"></i> ไม่อนุมัติ
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )
      )}

      {/* Add / Edit Package Modal */}
      <Modal
        isOpen={isAddOpen || !!editingPackage}
        onClose={() => { setIsAddOpen(false); setEditingPackage(null); resetForm() }}
        title={editingPackage ? 'แก้ไขแพ็กเกจโฆษณา' : 'เพิ่มแพ็กเกจใหม่'}
        maxWidth="max-w-xl"
      >
        <form onSubmit={handleSubmit} className="space-y-4 py-2">
          {error && (
            <div className="px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
              <i className="fas fa-exclamation-circle shrink-0"></i>
              <span>{error}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">ชื่อแพ็กเกจโฆษณา</label>
              <input
                type="text"
                value={form.name}
                onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                placeholder="เช่น VIP โปรโมทร้านค้า 3 เดือน"
                className="w-full px-4 py-2.5 rounded-xl border text-sm outline-none focus:ring-2 focus:ring-blue-500 transition"
                required
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">คำอธิบายรายละเอียด</label>
              <textarea
                value={form.description}
                onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                placeholder="อธิบายสิทธิพิเศษโดยสังเขป..."
                rows={2}
                className="w-full px-4 py-2.5 rounded-xl border text-sm outline-none focus:ring-2 focus:ring-blue-500 transition resize-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">ราคาค่าบริการ (บาท)</label>
              <input
                type="number"
                value={form.price || ''}
                onChange={e => setForm(f => ({ ...f, price: parseFloat(e.target.value) || 0 }))}
                placeholder="0"
                min={0}
                className="w-full px-4 py-2.5 rounded-xl border text-sm outline-none focus:ring-2 focus:ring-blue-500 transition"
                required
              />
            </div>

            <div className="flex gap-2">
              <div className="flex-1">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">ระยะเวลาใช้งาน</label>
                <input
                  type="number"
                  value={form.duration_value}
                  onChange={e => setForm(f => ({ ...f, duration_value: parseInt(e.target.value) || 1 }))}
                  placeholder="30"
                  min={1}
                  className="w-full px-4 py-2.5 rounded-xl border text-sm outline-none focus:ring-2 focus:ring-blue-500 transition"
                  required
                />
              </div>
              <div className="w-28">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">หน่วยเวลา</label>
                <select
                  value={form.duration_unit}
                  onChange={e => setForm(f => ({ ...f, duration_unit: e.target.value as 'day' | 'month' }))}
                  className="w-full px-3 py-2.5 rounded-xl border text-sm outline-none focus:ring-2 focus:ring-blue-500 transition bg-white"
                >
                  <option value="day">วัน</option>
                  <option value="month">เดือน</option>
                </select>
              </div>
            </div>
          </div>

          <div className="border-t pt-4 border-slate-100">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">เลือกตัวเลือกสิทธิ์พิเศษในแพ็กเกจ</label>
            
            <div className="space-y-3">
              {ALL_OPTIONS.map(opt => {
                const isActive = form.options.includes(opt.key)
                return (
                  <div
                    key={opt.key}
                    onClick={() => handleOptionToggle(opt.key)}
                    className={`flex items-start gap-3 p-3.5 rounded-xl border cursor-pointer transition ${isActive ? 'bg-blue-50/50 border-blue-500 shadow-sm' : 'hover:bg-slate-50'}`}
                  >
                    <div className="mt-0.5">
                      <div className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${isActive ? 'bg-blue-600 border-blue-600 text-white' : 'border-slate-300'}`}>
                        {isActive && <i className="fas fa-check text-[10px]"></i>}
                      </div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <i className={`fas ${opt.icon} ${isActive ? 'text-blue-600' : 'text-slate-400'}`}></i>
                        <span className="text-sm font-semibold text-slate-800">{opt.label}</span>
                      </div>
                      <p className="text-xs text-slate-400 mt-1 leading-relaxed">{opt.desc}</p>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          <div className="flex items-center gap-3 border-t pt-4 border-slate-100">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">สถานะเปิดใช้งาน</span>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={form.status === 1}
                onChange={e => setForm(f => ({ ...f, status: e.target.checked ? 1 : 0 }))}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
            </label>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={() => { setIsAddOpen(false); setEditingPackage(null); resetForm() }}
              className="px-4 py-2.5 rounded-xl border font-semibold text-sm hover:bg-slate-50 transition active:scale-95"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              disabled={saveMut.isPending}
              className="px-5 py-2.5 rounded-xl bg-blue-900 hover:bg-blue-800 text-white font-semibold text-sm transition active:scale-95 flex items-center gap-2"
            >
              {saveMut.isPending ? <><i className="fas fa-spinner fa-spin"></i> กำลังบันทึก...</> : 'บันทึกข้อมูล'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Confirm Delete Modal */}
      <Modal
        isOpen={deletingId !== null}
        onClose={() => setDeletingId(null)}
        title="ยืนยันการลบแพ็กเกจ"
        maxWidth="max-w-sm"
      >
        <div className="text-center py-2">
          <i className="fas fa-exclamation-triangle text-3xl text-red-500 mb-3 block animate-bounce"></i>
          <p className="text-sm font-semibold text-slate-800">คุณแน่ใจหรือไม่ว่าต้องการลบแพ็กเกจนี้?</p>
          <p className="text-xs text-slate-400 mt-1 leading-relaxed">การลบแพ็กเกจโฆษณาจะไม่สามารถย้อนกลับได้ ข้อมูลแพ็กเกจนี้จะถูกลบออกจากระบบทันที</p>
          
          <div className="flex gap-3 mt-6">
            <button
              onClick={() => setDeletingId(null)}
              className="flex-1 py-2.5 rounded-xl border font-semibold text-sm hover:bg-slate-50 transition active:scale-95"
            >
              ยกเลิก
            </button>
            <button
              onClick={() => deletingId && deleteMut.mutate(deletingId)}
              disabled={deleteMut.isPending}
              className="flex-1 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-semibold text-sm transition active:scale-95 flex items-center justify-center gap-2"
            >
              {deleteMut.isPending ? <><i className="fas fa-spinner fa-spin"></i> กำลังลบ...</> : 'ลบแพ็กเกจ'}
            </button>
          </div>
        </div>
      </Modal>

      {/* Beautiful Slip Image Lightbox Preview Modal */}
      <Modal
        isOpen={previewImage !== null}
        onClose={() => setPreviewImage(null)}
        title="ขยายสลิปหลักฐานโอนเงิน"
        maxWidth="max-w-md"
      >
        <div className="flex items-center justify-center p-2 bg-slate-900 rounded-2xl overflow-hidden shadow-inner">
          {previewImage && (
            <img 
              src={`https://www.uttgo.com/slipImage/${previewImage}`} 
              alt="Slip Transfer Fullsize" 
              className="max-h-[70vh] max-w-full object-contain rounded"
            />
          )}
        </div>
      </Modal>
    </div>
  )
}

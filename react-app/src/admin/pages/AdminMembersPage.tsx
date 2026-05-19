import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import adminApi from '../adminApi'
import Modal from '../components/Modal'
import { avatarImageUrl } from '@/utils/imageUrl'

interface Member {
  id: number
  name: string
  email: string
  type: 'general' | 'business'
  phone: string
  business_name: string
  avatar: string
  status: 'active' | 'pending' | 'banned'
  created_at: string
}

export default function AdminMembersPage() {
  const qc = useQueryClient()
  const [page, setPage] = useState(1)
  const [q, setQ] = useState('')
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const [type, setType] = useState('')

  // Modals state
  const [isAddOpen, setIsAddOpen] = useState(false)
  const [editingMember, setEditingMember] = useState<Member | null>(null)
  const [deletingId, setDeletingId] = useState<number | null>(null)

  // Form states
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    type: 'general' as 'general' | 'business',
    phone: '',
    business_name: '',
    avatar: '',
    status: 'active' as 'active' | 'pending' | 'banned'
  })
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')

  const { data, isLoading } = useQuery({
    queryKey: ['admin-members', page, search, status, type],
    queryFn: () => adminApi.get('/api/admin/members.php', {
      params: {
        page,
        limit: 20,
        q: search || undefined,
        status: status || undefined,
        type: type || undefined
      }
    }).then(r => r.data),
  })

  const addMut = useMutation({
    mutationFn: (body: typeof formData) => adminApi.post('/api/admin/members.php', body),
    onSuccess: () => {
      setIsAddOpen(false)
      resetForm()
      qc.invalidateQueries({ queryKey: ['admin-members'] })
    },
    onError: (err: any) => {
      setError(err?.response?.data?.error || 'บันทึกข้อมูลไม่สำเร็จ')
    }
  })

  const editMut = useMutation({
    mutationFn: ({ id, body }: { id: number, body: typeof formData }) => adminApi.put(`/api/admin/member.php?id=${id}`, body),
    onSuccess: () => {
      setEditingMember(null)
      resetForm()
      qc.invalidateQueries({ queryKey: ['admin-members'] })
    },
    onError: (err: any) => {
      setError(err?.response?.data?.error || 'แก้ไขข้อมูลไม่สำเร็จ')
    }
  })

  const deleteMut = useMutation({
    mutationFn: (id: number) => adminApi.delete(`/api/admin/member.php?id=${id}`),
    onSuccess: () => {
      setDeletingId(null)
      qc.invalidateQueries({ queryKey: ['admin-members'] })
    }
  })

  async function handleAvatarUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    setError('')
    const fd = new FormData()
    fd.append('file', file)
    fd.append('type', 'avatar')
    try {
      const res = await adminApi.post('/api/admin/upload.php', fd, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      setFormData(f => ({ ...f, avatar: res.data.filename }))
    } catch (err: any) {
      setError(err?.response?.data?.error || 'อัปโหลดรูปโปรไฟล์ไม่สำเร็จ')
    } finally {
      setUploading(false)
    }
  }

  function handleSearch(e: React.FormEvent) {
    e.preventDefault()
    setSearch(q)
    setPage(1)
  }

  function resetForm() {
    setFormData({
      name: '',
      email: '',
      password: '',
      type: 'general',
      phone: '',
      business_name: '',
      avatar: '',
      status: 'active'
    })
    setError('')
  }

  function openEdit(m: Member) {
    setEditingMember(m)
    setFormData({
      name: m.name,
      email: m.email,
      password: '', // Leave blank by default on edit
      type: m.type,
      phone: m.phone || '',
      business_name: m.business_name || '',
      avatar: m.avatar || '',
      status: m.status
    })
    setError('')
  }

  function submitAdd(e: React.FormEvent) {
    e.preventDefault()
    if (!formData.name.trim() || !formData.email.trim()) {
      setError('กรุณากรอกชื่อและอีเมล')
      return
    }
    addMut.mutate(formData)
  }

  function submitEdit(e: React.FormEvent) {
    e.preventDefault()
    if (!editingMember) return
    if (!formData.name.trim() || !formData.email.trim()) {
      setError('กรุณากรอกชื่อและอีเมล')
      return
    }
    editMut.mutate({ id: editingMember.id, body: formData })
  }

  const getInitials = (name: string) => {
    return name.slice(0, 2).toUpperCase()
  }

  return (
    <div className="space-y-6 max-w-6xl">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <i className="fa-solid fa-users text-blue-500"></i>
            จัดการสมาชิก / Members
          </h1>
          <p className="text-xs text-slate-400 mt-1">จัดการรายชื่อผู้ใช้งานระบบท่องเที่ยวและผู้ประกอบการท้องถิ่น</p>
        </div>
        <button
          onClick={() => { resetForm(); setIsAddOpen(true) }}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold rounded-xl transition-all shadow-lg shadow-blue-500/20 active:scale-95"
        >
          <i className="fa-solid fa-user-plus"></i>
          เพิ่มสมาชิกใหม่
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3 flex-1">
          <form onSubmit={handleSearch} className="flex gap-2 min-w-[240px] max-w-md w-full">
            <input
              value={q}
              onChange={e => setQ(e.target.value)}
              placeholder="ค้นหาชื่อ, อีเมล, เบอร์โทร..."
              className="text-sm px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-700 outline-none focus:ring-2 focus:ring-blue-400 flex-1"
            />
            <button type="submit" className="px-4 py-2.5 bg-slate-800 text-white rounded-xl text-sm hover:bg-slate-700 transition-all font-semibold active:scale-95">
              <i className="fa fa-search"></i>
            </button>
          </form>

          <select
            value={type}
            onChange={e => { setType(e.target.value); setPage(1) }}
            className="text-sm px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-700 outline-none focus:ring-2 focus:ring-blue-400"
          >
            <option value="">ทุกประเภท</option>
            <option value="general">ทั่วไป (General)</option>
            <option value="business">ผู้ประกอบการ (Business)</option>
          </select>

          <select
            value={status}
            onChange={e => { setStatus(e.target.value); setPage(1) }}
            className="text-sm px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-700 outline-none focus:ring-2 focus:ring-blue-400"
          >
            <option value="">ทุกสถานะ</option>
            <option value="active">ปกติ (Active)</option>
            <option value="pending">รอการตรวจสอบ (Pending)</option>
            <option value="banned">ระงับการใช้งาน (Banned)</option>
          </select>
        </div>
      </div>

      {/* Table / List card */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-3">
            <i className="fa fa-circle-o-notch fa-spin text-3xl text-blue-500"></i>
            <span className="text-sm text-slate-400">กำลังโหลดข้อมูล...</span>
          </div>
        ) : !data?.items || data.items.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-slate-400">
            <i className="fa-solid fa-users-slash text-4xl mb-3"></i>
            <p className="text-sm">ไม่พบรายชื่อสมาชิก</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 font-semibold">
                  <th className="px-5 py-4 text-left w-14">#</th>
                  <th className="px-5 py-4 text-left">สมาชิก</th>
                  <th className="px-5 py-4 text-left">ประเภท / เบอร์โทร</th>
                  <th className="px-5 py-4 text-left">สถานะ</th>
                  <th className="px-5 py-4 text-left">วันที่สมัคร</th>
                  <th className="px-5 py-4 text-center w-28">การจัดการ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {data.items.map((m: Member, idx: number) => {
                  const num = (page - 1) * 20 + idx + 1
                  return (
                    <tr key={m.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="px-5 py-4 font-medium text-slate-400">{num}</td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          {m.avatar ? (
                            <img src={avatarImageUrl(m.avatar)} alt={m.name} className="w-10 h-10 rounded-full object-cover border border-slate-100" />
                          ) : (
                            <div className="w-10 h-10 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-xs">
                              {getInitials(m.name)}
                            </div>
                          )}
                          <div className="flex flex-col min-w-0">
                            <span className="font-semibold text-slate-800 truncate">{m.name}</span>
                            <span className="text-xs text-slate-400 truncate">{m.email}</span>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex flex-col">
                          <span className={`text-xs font-semibold px-2 py-0.5 rounded-md inline-block w-fit ${
                            m.type === 'business' ? 'bg-purple-50 text-purple-600 border border-purple-100' : 'bg-slate-100 text-slate-600'
                          }`}>
                            {m.type === 'business' ? `ผู้ประกอบการ (${m.business_name || 'ไม่ระบุชื่อร้าน'})` : 'ทั่วไป'}
                          </span>
                          <span className="text-xs text-slate-400 mt-1">{m.phone || '-'}</span>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <span className={`inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full ${
                          m.status === 'active' ? 'bg-green-50 text-green-700 border border-green-100' :
                          m.status === 'pending' ? 'bg-amber-50 text-amber-700 border border-amber-100' :
                          'bg-red-50 text-red-700 border border-red-100'
                        }`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${
                            m.status === 'active' ? 'bg-green-500' :
                            m.status === 'pending' ? 'bg-amber-500' :
                            'bg-red-500'
                          }`}></span>
                          {m.status === 'active' ? 'ปกติ' :
                           m.status === 'pending' ? 'รอตรวจสอบ' :
                           'ระงับการใช้งาน'}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-xs text-slate-400">
                        {new Date(m.created_at).toLocaleDateString('th-TH', { year: 'numeric', month: 'short', day: 'numeric' })}
                      </td>
                      <td className="px-5 py-4 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            onClick={() => openEdit(m)}
                            className="p-2 text-blue-600 hover:bg-blue-50 rounded-xl transition-all"
                            title="แก้ไขสมาชิก"
                          >
                            <i className="fa-solid fa-user-pen text-sm"></i>
                          </button>
                          <button
                            onClick={() => setDeletingId(m.id)}
                            className="p-2 text-red-600 hover:bg-red-50 rounded-xl transition-all"
                            title="ลบสมาชิก"
                          >
                            <i className="fa-solid fa-trash-can text-sm"></i>
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {data && data.total > 20 && (
          <div className="px-5 py-4 border-t border-slate-100 flex items-center justify-between gap-4">
            <span className="text-xs text-slate-400">ทั้งหมด {data.total} คน</span>
            <div className="flex gap-1">
              <button
                disabled={page <= 1}
                onClick={() => setPage(p => p - 1)}
                className="px-3 py-1.5 text-xs font-semibold rounded-lg border hover:bg-slate-50 transition-colors disabled:opacity-50"
              >
                ก่อนหน้า
              </button>
              <button
                disabled={!data.has_more}
                onClick={() => setPage(p => p + 1)}
                className="px-3 py-1.5 text-xs font-semibold rounded-lg border hover:bg-slate-50 transition-colors disabled:opacity-50"
              >
                ถัดไป
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Add Modal */}
      <Modal isOpen={isAddOpen} onClose={() => setIsAddOpen(false)} title="เพิ่มสมาชิกใหม่" maxWidth="max-w-xl">
        <form onSubmit={submitAdd} className="space-y-4">
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 text-red-600 rounded-xl text-xs font-medium flex items-center gap-2">
              <i className="fa-solid fa-triangle-exclamation"></i>
              {error}
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">ชื่อ-นามสกุล <span className="text-red-500">*</span></label>
              <input
                type="text"
                value={formData.name}
                onChange={e => setFormData(v => ({ ...v, name: e.target.value }))}
                placeholder="สมชาย ใจดี"
                required
                className="w-full px-3 py-2 border border-slate-200 bg-white text-slate-800 text-sm rounded-lg outline-none focus:ring-2 focus:ring-blue-400"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">อีเมล <span className="text-red-500">*</span></label>
              <input
                type="email"
                value={formData.email}
                onChange={e => setFormData(v => ({ ...v, email: e.target.value }))}
                placeholder="somchai@email.com"
                required
                className="w-full px-3 py-2 border border-slate-200 bg-white text-slate-800 text-sm rounded-lg outline-none focus:ring-2 focus:ring-blue-400"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">รหัสผ่าน <span className="text-red-500">*</span></label>
              <input
                type="password"
                value={formData.password}
                onChange={e => setFormData(v => ({ ...v, password: e.target.value }))}
                placeholder="ค่าเริ่มต้น: 123456"
                className="w-full px-3 py-2 border border-slate-200 bg-white text-slate-800 text-sm rounded-lg outline-none focus:ring-2 focus:ring-blue-400"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">เบอร์โทรศัพท์</label>
              <input
                type="text"
                value={formData.phone}
                onChange={e => setFormData(v => ({ ...v, phone: e.target.value }))}
                placeholder="089-xxxxxxx"
                className="w-full px-3 py-2 border border-slate-200 bg-white text-slate-800 text-sm rounded-lg outline-none focus:ring-2 focus:ring-blue-400"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">ประเภทสมาชิก</label>
              <select
                value={formData.type}
                onChange={e => setFormData(v => ({ ...v, type: e.target.value as any }))}
                className="w-full px-3 py-2 border border-slate-200 bg-white text-slate-800 text-sm rounded-lg outline-none focus:ring-2 focus:ring-blue-400"
              >
                <option value="general">ทั่วไป (General)</option>
                <option value="business">ผู้ประกอบการ (Business)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">สถานะการใช้งาน</label>
              <select
                value={formData.status}
                onChange={e => setFormData(v => ({ ...v, status: e.target.value as any }))}
                className="w-full px-3 py-2 border border-slate-200 bg-white text-slate-800 text-sm rounded-lg outline-none focus:ring-2 focus:ring-blue-400"
              >
                <option value="active">ปกติ (Active)</option>
                <option value="pending">รอการตรวจสอบ (Pending)</option>
                <option value="banned">ระงับการใช้งาน (Banned)</option>
              </select>
            </div>
          </div>

          {formData.type === 'business' && (
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">ชื่อธุรกิจ / ชื่อร้านค้า <span className="text-red-500">*</span></label>
              <input
                type="text"
                value={formData.business_name}
                onChange={e => setFormData(v => ({ ...v, business_name: e.target.value }))}
                placeholder="ร้านกาแฟอร่อย ณ อุตรดิตถ์"
                required
                className="w-full px-3 py-2 border border-slate-200 bg-white text-slate-800 text-sm rounded-lg outline-none focus:ring-2 focus:ring-blue-400"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-2">รูปโปรไฟล์ (Avatar)</label>
            <div className="flex items-center gap-4">
              {formData.avatar ? (
                <div className="relative group shrink-0">
                  <img
                    src={avatarImageUrl(formData.avatar)}
                    alt="avatar-preview"
                    className="w-20 h-20 rounded-full object-cover border-2 border-blue-100 shadow-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setFormData(f => ({ ...f, avatar: '' }))}
                    className="absolute -top-1 -right-1 bg-red-500 hover:bg-red-600 text-white rounded-full p-1 shadow-md transition-all active:scale-90"
                    title="ลบรูปภาพ"
                  >
                    <i className="fa-solid fa-xmark text-[10px] w-3 h-3 flex items-center justify-center"></i>
                  </button>
                </div>
              ) : (
                <div className="w-20 h-20 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-400 font-medium text-xs shrink-0">
                  ไม่มีรูปภาพ
                </div>
              )}
              
              <div className="flex-1">
                <label className={`flex flex-col items-center justify-center h-20 rounded-2xl border-2 border-dashed border-slate-200 hover:border-blue-400 transition-colors cursor-pointer text-slate-400 hover:text-blue-500 ${uploading ? 'opacity-50 pointer-events-none' : ''}`}>
                  <i className="fa-solid fa-cloud-arrow-up text-lg mb-1"></i>
                  <span className="text-[10px] font-semibold">คลิกเพื่ออัปโหลดรูปภาพ</span>
                  <input type="file" accept="image/*" onChange={handleAvatarUpload} className="hidden" disabled={uploading} />
                </label>
                {uploading && <p className="mt-1 text-[10px] text-blue-500 font-bold animate-pulse text-center">กำลังอัปโหลด...</p>}
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setIsAddOpen(false)}
              className="px-4 py-2 border text-slate-600 hover:bg-slate-50 text-sm font-semibold rounded-lg transition-colors"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              disabled={addMut.isPending || uploading}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold rounded-lg transition-colors disabled:opacity-50"
            >
              {addMut.isPending ? 'กำลังบันทึก...' : 'เพิ่มสมาชิก'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Edit Modal */}
      <Modal isOpen={!!editingMember} onClose={() => setEditingMember(null)} title="แก้ไขข้อมูลสมาชิก" maxWidth="max-w-xl">
        <form onSubmit={submitEdit} className="space-y-4">
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 text-red-600 rounded-xl text-xs font-medium flex items-center gap-2">
              <i className="fa-solid fa-triangle-exclamation"></i>
              {error}
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">ชื่อ-นามสกุล <span className="text-red-500">*</span></label>
              <input
                type="text"
                value={formData.name}
                onChange={e => setFormData(v => ({ ...v, name: e.target.value }))}
                placeholder="สมชาย ใจดี"
                required
                className="w-full px-3 py-2 border border-slate-200 bg-white text-slate-800 text-sm rounded-lg outline-none focus:ring-2 focus:ring-blue-400"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">อีเมล <span className="text-red-500">*</span></label>
              <input
                type="email"
                value={formData.email}
                onChange={e => setFormData(v => ({ ...v, email: e.target.value }))}
                placeholder="somchai@email.com"
                required
                className="w-full px-3 py-2 border border-slate-200 bg-white text-slate-800 text-sm rounded-lg outline-none focus:ring-2 focus:ring-blue-400"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">เปลี่ยนรหัสผ่าน (ว่างไว้หากไม่เปลี่ยน)</label>
              <input
                type="password"
                value={formData.password}
                onChange={e => setFormData(v => ({ ...v, password: e.target.value }))}
                placeholder="ใส่รหัสผ่านใหม่..."
                className="w-full px-3 py-2 border border-slate-200 bg-white text-slate-800 text-sm rounded-lg outline-none focus:ring-2 focus:ring-blue-400"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">เบอร์โทรศัพท์</label>
              <input
                type="text"
                value={formData.phone}
                onChange={e => setFormData(v => ({ ...v, phone: e.target.value }))}
                placeholder="089-xxxxxxx"
                className="w-full px-3 py-2 border border-slate-200 bg-white text-slate-800 text-sm rounded-lg outline-none focus:ring-2 focus:ring-blue-400"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">ประเภทสมาชิก</label>
              <select
                value={formData.type}
                onChange={e => setFormData(v => ({ ...v, type: e.target.value as any }))}
                className="w-full px-3 py-2 border border-slate-200 bg-white text-slate-800 text-sm rounded-lg outline-none focus:ring-2 focus:ring-blue-400"
              >
                <option value="general">ทั่วไป (General)</option>
                <option value="business">ผู้ประกอบการ (Business)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">สถานะการใช้งาน</label>
              <select
                value={formData.status}
                onChange={e => setFormData(v => ({ ...v, status: e.target.value as any }))}
                className="w-full px-3 py-2 border border-slate-200 bg-white text-slate-800 text-sm rounded-lg outline-none focus:ring-2 focus:ring-blue-400"
              >
                <option value="active">ปกติ (Active)</option>
                <option value="pending">รอการตรวจสอบ (Pending)</option>
                <option value="banned">ระงับการใช้งาน (Banned)</option>
              </select>
            </div>
          </div>

          {formData.type === 'business' && (
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">ชื่อธุรกิจ / ชื่อร้านค้า <span className="text-red-500">*</span></label>
              <input
                type="text"
                value={formData.business_name}
                onChange={e => setFormData(v => ({ ...v, business_name: e.target.value }))}
                placeholder="ร้านกาแฟอร่อย ณ อุตรดิตถ์"
                required
                className="w-full px-3 py-2 border border-slate-200 bg-white text-slate-800 text-sm rounded-lg outline-none focus:ring-2 focus:ring-blue-400"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-2">รูปโปรไฟล์ (Avatar)</label>
            <div className="flex items-center gap-4">
              {formData.avatar ? (
                <div className="relative group shrink-0">
                  <img
                    src={avatarImageUrl(formData.avatar)}
                    alt="avatar-preview"
                    className="w-20 h-20 rounded-full object-cover border-2 border-blue-100 shadow-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setFormData(f => ({ ...f, avatar: '' }))}
                    className="absolute -top-1 -right-1 bg-red-500 hover:bg-red-600 text-white rounded-full p-1 shadow-md transition-all active:scale-90"
                    title="ลบรูปภาพ"
                  >
                    <i className="fa-solid fa-xmark text-[10px] w-3 h-3 flex items-center justify-center"></i>
                  </button>
                </div>
              ) : (
                <div className="w-20 h-20 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-400 font-medium text-xs shrink-0">
                  ไม่มีรูปภาพ
                </div>
              )}
              
              <div className="flex-1">
                <label className={`flex flex-col items-center justify-center h-20 rounded-2xl border-2 border-dashed border-slate-200 hover:border-blue-400 transition-colors cursor-pointer text-slate-400 hover:text-blue-500 ${uploading ? 'opacity-50 pointer-events-none' : ''}`}>
                  <i className="fa-solid fa-cloud-arrow-up text-lg mb-1"></i>
                  <span className="text-[10px] font-semibold">คลิกเพื่ออัปโหลดรูปภาพ</span>
                  <input type="file" accept="image/*" onChange={handleAvatarUpload} className="hidden" disabled={uploading} />
                </label>
                {uploading && <p className="mt-1 text-[10px] text-blue-500 font-bold animate-pulse text-center">กำลังอัปโหลด...</p>}
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setEditingMember(null)}
              className="px-4 py-2 border text-slate-600 hover:bg-slate-50 text-sm font-semibold rounded-lg transition-colors"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              disabled={editMut.isPending || uploading}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold rounded-lg transition-colors disabled:opacity-50"
            >
              {editMut.isPending ? 'กำลังบันทึก...' : 'บันทึกการแก้ไข'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal (Minimal as requested) */}
      <Modal isOpen={!!deletingId} onClose={() => setDeletingId(null)} title="ยืนยันการลบสมาชิก" maxWidth="max-w-sm">
        <div className="text-center space-y-4">
          <div className="w-12 h-12 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto text-xl">
            <i className="fa-solid fa-trash-can"></i>
          </div>
          <div className="space-y-1">
            <h4 className="font-bold text-slate-800 text-sm">ลบสมาชิกรายนี้ออกจากระบบ?</h4>
            <p className="text-xs text-slate-400">การลบข้อมูลนี้จะไม่สามารถย้อนกลับได้</p>
          </div>
          <div className="flex gap-2 pt-2">
            <button
              onClick={() => setDeletingId(null)}
              className="flex-1 py-2 text-xs font-bold border border-slate-200 text-slate-600 rounded-xl hover:bg-slate-50 transition-colors"
            >
              ยกเลิก
            </button>
            <button
              onClick={() => deletingId && deleteMut.mutate(deletingId)}
              disabled={deleteMut.isPending}
              className="flex-1 py-2 text-xs font-bold bg-red-600 hover:bg-red-500 text-white rounded-xl transition-colors disabled:opacity-50"
            >
              {deleteMut.isPending ? 'กำลังลบ...' : 'ยืนยันลบ'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  )
}

import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import adminApi from '../adminApi'
import Modal from '../components/Modal'
import { useAdminAuth } from '../AdminAuthContext'

interface AdminAccount {
  id: number
  adm_name: string
  adm_email: string
  role: 'superadmin' | 'admin'
  permissions: string[]
  created_at: string
}

const MENU_PERMS = [
  { key: 'dashboard',   label: 'Dashboard',          icon: 'fa-gauge-high' },
  { key: 'listings',    label: 'สถานที่ / Listings', icon: 'fa-list-ul' },
  { key: 'blogs',       label: 'บทความ / Blogs',     icon: 'fa-newspaper' },
  { key: 'categories',  label: 'หมวดหมู่',           icon: 'fa-layer-group' },
  { key: 'amphoes',     label: 'อำเภอ',              icon: 'fa-location-dot' },
  { key: 'members',     label: 'จัดการสมาชิก',      icon: 'fa-users' },
  { key: 'ad-packages', label: 'แพ็กเกจโฆษณา',     icon: 'fa-rectangle-ad' },
  { key: 'settings',    label: 'ตั้งค่า',            icon: 'fa-gears' },
]

const emptyForm = {
  adm_name: '',
  adm_email: '',
  adm_password: '',
  role: 'admin' as 'superadmin' | 'admin',
  permissions: [] as string[],
}

function RoleBadge({ role }: { role: 'superadmin' | 'admin' }) {
  return role === 'superadmin' ? (
    <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-yellow-50 text-yellow-700 border border-yellow-200">
      <i className="fa-solid fa-crown text-[9px]"></i>SuperAdmin
    </span>
  ) : (
    <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-blue-50 text-blue-600 border border-blue-200">
      <i className="fa-solid fa-user-shield text-[9px]"></i>Admin
    </span>
  )
}

export default function AdminAccountsPage() {
  const qc = useQueryClient()
  const { user: me } = useAdminAuth()
  const isSuperAdmin = me?.role === 'superadmin'

  const [page, setPage] = useState(1)
  const [q, setQ] = useState('')
  const [search, setSearch] = useState('')
  const [isAddOpen, setIsAddOpen] = useState(false)
  const [editing, setEditing] = useState<AdminAccount | null>(null)
  const [deletingId, setDeletingId] = useState<number | null>(null)

  const [form, setForm] = useState(emptyForm)
  const [showPass, setShowPass] = useState(false)
  const [error, setError] = useState('')

  const { data, isLoading } = useQuery({
    queryKey: ['admin-accounts', page, search],
    queryFn: () => adminApi.get('/api/admin/admins.php', {
      params: { page, limit: 20, q: search || undefined },
    }).then(r => r.data),
  })

  const addMut = useMutation({
    mutationFn: (body: typeof emptyForm) => adminApi.post('/api/admin/admins.php', body),
    onSuccess: () => { setIsAddOpen(false); resetForm(); qc.invalidateQueries({ queryKey: ['admin-accounts'] }) },
    onError: (err: any) => setError(err?.response?.data?.error || 'บันทึกข้อมูลไม่สำเร็จ'),
  })

  const editMut = useMutation({
    mutationFn: ({ id, body }: { id: number; body: typeof emptyForm }) =>
      adminApi.put(`/api/admin/admin_account.php?id=${id}`, body),
    onSuccess: () => { setEditing(null); resetForm(); qc.invalidateQueries({ queryKey: ['admin-accounts'] }) },
    onError: (err: any) => setError(err?.response?.data?.error || 'แก้ไขข้อมูลไม่สำเร็จ'),
  })

  const deleteMut = useMutation({
    mutationFn: (id: number) => adminApi.delete(`/api/admin/admin_account.php?id=${id}`),
    onSuccess: () => { setDeletingId(null); qc.invalidateQueries({ queryKey: ['admin-accounts'] }) },
    onError: (err: any) => setError(err?.response?.data?.error || 'ลบไม่สำเร็จ'),
  })

  function resetForm() { setForm(emptyForm); setError(''); setShowPass(false) }

  function openEdit(a: AdminAccount) {
    setEditing(a)
    setForm({ adm_name: a.adm_name, adm_email: a.adm_email, adm_password: '', role: a.role, permissions: a.permissions ?? [] })
    setError('')
    setShowPass(false)
  }

  function togglePerm(key: string) {
    setForm(f => ({
      ...f,
      permissions: f.permissions.includes(key)
        ? f.permissions.filter(p => p !== key)
        : [...f.permissions, key],
    }))
  }

  function toggleAllPerms(checked: boolean) {
    setForm(f => ({ ...f, permissions: checked ? MENU_PERMS.map(p => p.key) : [] }))
  }

  function submitAdd(e: React.FormEvent) {
    e.preventDefault()
    if (!form.adm_name.trim() || !form.adm_email.trim()) { setError('กรุณากรอกชื่อและอีเมล'); return }
    if (form.adm_password.length < 6) { setError('รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร'); return }
    addMut.mutate(form)
  }

  function submitEdit(e: React.FormEvent) {
    e.preventDefault()
    if (!editing) return
    if (!form.adm_name.trim() || !form.adm_email.trim()) { setError('กรุณากรอกชื่อและอีเมล'); return }
    editMut.mutate({ id: editing.id, body: form })
  }

  const allChecked = MENU_PERMS.every(p => form.permissions.includes(p.key))
  const someChecked = MENU_PERMS.some(p => form.permissions.includes(p.key))

  const formFields = (
    <div className="space-y-4">
      {error && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-600 rounded-xl text-xs font-medium flex items-center gap-2">
          <i className="fa-solid fa-triangle-exclamation"></i>{error}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            ชื่อแอดมิน <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={form.adm_name}
            onChange={e => setForm(f => ({ ...f, adm_name: e.target.value }))}
            placeholder="เช่น สมชาย ผู้ดูแล"
            className="w-full px-3 py-2 border border-slate-200 bg-white text-slate-800 text-sm rounded-lg outline-none focus:ring-2 focus:ring-blue-400"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            อีเมล <span className="text-red-500">*</span>
          </label>
          <input
            type="email"
            value={form.adm_email}
            onChange={e => setForm(f => ({ ...f, adm_email: e.target.value }))}
            placeholder="admin@example.com"
            className="w-full px-3 py-2 border border-slate-200 bg-white text-slate-800 text-sm rounded-lg outline-none focus:ring-2 focus:ring-blue-400"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
          {editing ? 'เปลี่ยนรหัสผ่าน (ว่างไว้หากไม่เปลี่ยน)' : <>รหัสผ่าน <span className="text-red-500">*</span></>}
        </label>
        <div className="relative">
          <input
            type={showPass ? 'text' : 'password'}
            value={form.adm_password}
            onChange={e => setForm(f => ({ ...f, adm_password: e.target.value }))}
            placeholder={editing ? 'ใส่รหัสผ่านใหม่...' : 'อย่างน้อย 6 ตัวอักษร'}
            className="w-full px-3 py-2 pr-10 border border-slate-200 bg-white text-slate-800 text-sm rounded-lg outline-none focus:ring-2 focus:ring-blue-400"
          />
          <button
            type="button"
            onClick={() => setShowPass(s => !s)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
          >
            <i className={`fa-solid ${showPass ? 'fa-eye-slash' : 'fa-eye'} text-sm`}></i>
          </button>
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-700 mb-2">บทบาท (Role)</label>
        <div className="flex gap-3">
          <label className={`flex-1 flex items-center gap-3 px-4 py-3 rounded-xl border cursor-pointer transition-all ${
            form.role === 'admin' ? 'bg-blue-50 border-blue-400 text-blue-700' : 'bg-white border-slate-200 text-slate-500 hover:border-slate-300'
          }`}>
            <input
              type="radio" name="role" value="admin" checked={form.role === 'admin'}
              onChange={() => setForm(f => ({ ...f, role: 'admin' }))}
              className="accent-blue-600"
            />
            <div>
              <p className="text-sm font-semibold">Admin</p>
              <p className="text-[10px] mt-0.5 opacity-70">กำหนดสิทธิ์ได้เอง</p>
            </div>
          </label>

          {isSuperAdmin && (
            <label className={`flex-1 flex items-center gap-3 px-4 py-3 rounded-xl border cursor-pointer transition-all ${
              form.role === 'superadmin' ? 'bg-yellow-50 border-yellow-400 text-yellow-700' : 'bg-white border-slate-200 text-slate-500 hover:border-slate-300'
            }`}>
              <input
                type="radio" name="role" value="superadmin" checked={form.role === 'superadmin'}
                onChange={() => setForm(f => ({ ...f, role: 'superadmin' }))}
                className="accent-yellow-500"
              />
              <div>
                <p className="text-sm font-semibold flex items-center gap-1.5">
                  <i className="fa-solid fa-crown text-yellow-500 text-xs"></i>SuperAdmin
                </p>
                <p className="text-[10px] mt-0.5 opacity-70">เข้าถึงทุกอย่าง</p>
              </div>
            </label>
          )}
        </div>
      </div>

      {form.role === 'superadmin' ? (
        <div className="rounded-xl bg-yellow-50 border border-yellow-200 p-4 flex items-center gap-3">
          <i className="fa-solid fa-crown text-yellow-500 text-lg shrink-0"></i>
          <div>
            <p className="text-sm font-semibold text-yellow-800">SuperAdmin — เข้าถึงทุกเมนู</p>
            <p className="text-xs text-yellow-600 mt-0.5">ไม่ต้องกำหนดสิทธิ์แยก SuperAdmin มีสิทธิ์จัดการทุกอย่างโดยอัตโนมัติ</p>
          </div>
        </div>
      ) : (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-700">สิทธิ์เมนูที่เข้าถึงได้</span>
            <label className="flex items-center gap-1.5 cursor-pointer text-xs text-slate-500 hover:text-slate-700">
              <input
                type="checkbox"
                checked={allChecked}
                ref={el => { if (el) el.indeterminate = someChecked && !allChecked }}
                onChange={e => toggleAllPerms(e.target.checked)}
                className="w-3.5 h-3.5 accent-blue-600"
              />
              เลือกทั้งหมด
            </label>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {MENU_PERMS.map(p => (
              <label
                key={p.key}
                className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl border cursor-pointer transition-all select-none ${
                  form.permissions.includes(p.key)
                    ? 'bg-blue-50 border-blue-300 text-blue-700'
                    : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
                }`}
              >
                <input
                  type="checkbox"
                  checked={form.permissions.includes(p.key)}
                  onChange={() => togglePerm(p.key)}
                  className="w-4 h-4 accent-blue-600 shrink-0"
                />
                <i className={`fa-solid ${p.icon} text-xs w-3.5 text-center shrink-0`}></i>
                <span className="text-xs font-medium truncate">{p.label}</span>
              </label>
            ))}
          </div>
          {form.permissions.length === 0 && (
            <p className="text-xs text-amber-600 flex items-center gap-1.5 mt-1">
              <i className="fa-solid fa-triangle-exclamation"></i>
              ยังไม่ได้เลือกสิทธิ์ใดเลย แอดมินนี้จะไม่สามารถเข้าถึงเมนูใดได้
            </p>
          )}
        </div>
      )}
    </div>
  )

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <i className="fa-solid fa-user-shield text-blue-500"></i>จัดการแอดมิน
          </h1>
          <p className="text-xs text-slate-400 mt-1">เพิ่ม แก้ไข และกำหนดสิทธิ์การเข้าถึงเมนูของแต่ละแอดมิน</p>
        </div>
        <button
          onClick={() => { resetForm(); setIsAddOpen(true) }}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold rounded-xl transition-all shadow-lg shadow-blue-500/20 active:scale-95"
        >
          <i className="fa-solid fa-user-plus"></i>เพิ่มแอดมินใหม่
        </button>
      </div>

      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
        <form onSubmit={e => { e.preventDefault(); setSearch(q); setPage(1) }} className="flex gap-2 max-w-sm">
          <input
            value={q} onChange={e => setQ(e.target.value)} placeholder="ค้นหาชื่อ, อีเมล..."
            className="text-sm px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-700 outline-none focus:ring-2 focus:ring-blue-400 flex-1"
          />
          <button type="submit" className="px-4 py-2.5 bg-slate-800 text-white rounded-xl text-sm hover:bg-slate-700 transition-all font-semibold active:scale-95">
            <i className="fa fa-search"></i>
          </button>
        </form>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-3">
            <i className="fa fa-circle-o-notch fa-spin text-3xl text-blue-500"></i>
            <span className="text-sm text-slate-400">กำลังโหลดข้อมูล...</span>
          </div>
        ) : !data?.items?.length ? (
          <div className="flex flex-col items-center justify-center py-20 text-slate-400">
            <i className="fa-solid fa-user-shield text-4xl mb-3"></i>
            <p className="text-sm">ไม่พบข้อมูลแอดมิน</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 font-semibold">
                  <th className="px-5 py-4 text-left w-12">#</th>
                  <th className="px-5 py-4 text-left">แอดมิน</th>
                  <th className="px-5 py-4 text-left">บทบาท / สิทธิ์</th>
                  <th className="px-5 py-4 text-left">วันที่เพิ่ม</th>
                  <th className="px-5 py-4 text-center w-28">การจัดการ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {data.items.map((a: AdminAccount, idx: number) => (
                  <tr key={a.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-5 py-4 font-medium text-slate-400">{(page - 1) * 20 + idx + 1}</td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs shrink-0 ${
                          a.role === 'superadmin' ? 'bg-yellow-500 text-white' : 'bg-blue-600 text-white'
                        }`}>
                          {a.role === 'superadmin'
                            ? <i className="fa-solid fa-crown text-[11px]"></i>
                            : a.adm_name.slice(0, 2).toUpperCase()}
                        </div>
                        <div className="flex flex-col min-w-0">
                          <span className="font-semibold text-slate-800 truncate">{a.adm_name}</span>
                          <span className="text-xs text-slate-400 truncate">{a.adm_email}</span>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <div className="space-y-1.5">
                        <RoleBadge role={a.role} />
                        {a.role === 'admin' && (
                          <div className="flex flex-wrap gap-1 mt-1">
                            {(a.permissions ?? []).length === 0 ? (
                              <span className="text-[10px] text-slate-400 italic">ไม่มีสิทธิ์</span>
                            ) : (a.permissions ?? []).map(p => {
                              const mp = MENU_PERMS.find(m => m.key === p)
                              return mp ? (
                                <span key={p} className="text-[10px] font-medium px-1.5 py-0.5 bg-slate-100 text-slate-600 rounded-md">
                                  {mp.label}
                                </span>
                              ) : null
                            })}
                          </div>
                        )}
                        {a.role === 'superadmin' && (
                          <p className="text-[10px] text-yellow-600">เข้าถึงทุกเมนู</p>
                        )}
                      </div>
                    </td>
                    <td className="px-5 py-4 text-xs text-slate-400">
                      {a.created_at
                        ? new Date(a.created_at).toLocaleDateString('th-TH', { year: 'numeric', month: 'short', day: 'numeric' })
                        : '-'}
                    </td>
                    <td className="px-5 py-4 text-center">
                      <div className="flex items-center justify-center gap-1.5">
                        <button onClick={() => openEdit(a)} className="p-2 text-blue-600 hover:bg-blue-50 rounded-xl transition-all" title="แก้ไข">
                          <i className="fa-solid fa-user-pen text-sm"></i>
                        </button>
                        <button onClick={() => { setError(''); setDeletingId(a.id) }} className="p-2 text-red-600 hover:bg-red-50 rounded-xl transition-all" title="ลบ">
                          <i className="fa-solid fa-trash-can text-sm"></i>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {data && data.total > 20 && (
          <div className="px-5 py-4 border-t border-slate-100 flex items-center justify-between gap-4">
            <span className="text-xs text-slate-400">ทั้งหมด {data.total} บัญชี</span>
            <div className="flex gap-1">
              <button disabled={page <= 1} onClick={() => setPage(p => p - 1)}
                className="px-3 py-1.5 text-xs font-semibold rounded-lg border hover:bg-slate-50 transition-colors disabled:opacity-50">ก่อนหน้า</button>
              <button disabled={!data.has_more} onClick={() => setPage(p => p + 1)}
                className="px-3 py-1.5 text-xs font-semibold rounded-lg border hover:bg-slate-50 transition-colors disabled:opacity-50">ถัดไป</button>
            </div>
          </div>
        )}
      </div>

      {/* Add Modal */}
      <Modal isOpen={isAddOpen} onClose={() => setIsAddOpen(false)} title="เพิ่มแอดมินใหม่" maxWidth="max-w-lg">
        <form onSubmit={submitAdd} className="space-y-5">
          {formFields}
          <div className="flex justify-end gap-2 pt-4 border-t border-slate-100">
            <button type="button" onClick={() => setIsAddOpen(false)}
              className="px-4 py-2 border text-slate-600 hover:bg-slate-50 text-sm font-semibold rounded-lg transition-colors">ยกเลิก</button>
            <button type="submit" disabled={addMut.isPending}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold rounded-lg transition-colors disabled:opacity-50">
              {addMut.isPending ? 'กำลังบันทึก...' : 'เพิ่มแอดมิน'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Edit Modal */}
      <Modal isOpen={!!editing} onClose={() => setEditing(null)} title="แก้ไขข้อมูลแอดมิน" maxWidth="max-w-lg">
        <form onSubmit={submitEdit} className="space-y-5">
          {formFields}
          <div className="flex justify-end gap-2 pt-4 border-t border-slate-100">
            <button type="button" onClick={() => setEditing(null)}
              className="px-4 py-2 border text-slate-600 hover:bg-slate-50 text-sm font-semibold rounded-lg transition-colors">ยกเลิก</button>
            <button type="submit" disabled={editMut.isPending}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold rounded-lg transition-colors disabled:opacity-50">
              {editMut.isPending ? 'กำลังบันทึก...' : 'บันทึกการแก้ไข'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Modal */}
      <Modal isOpen={!!deletingId} onClose={() => setDeletingId(null)} title="ยืนยันการลบแอดมิน" maxWidth="max-w-sm">
        <div className="text-center space-y-4">
          <div className="w-12 h-12 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto text-xl">
            <i className="fa-solid fa-trash-can"></i>
          </div>
          <div className="space-y-1">
            <h4 className="font-bold text-slate-800 text-sm">ลบบัญชีแอดมินรายนี้?</h4>
            <p className="text-xs text-slate-400">การลบข้อมูลนี้จะไม่สามารถย้อนกลับได้</p>
          </div>
          {error && <p className="text-xs text-red-500 font-medium">{error}</p>}
          <div className="flex gap-2 pt-2">
            <button onClick={() => setDeletingId(null)}
              className="flex-1 py-2 text-xs font-bold border border-slate-200 text-slate-600 rounded-xl hover:bg-slate-50 transition-colors">ยกเลิก</button>
            <button onClick={() => deletingId && deleteMut.mutate(deletingId)} disabled={deleteMut.isPending}
              className="flex-1 py-2 text-xs font-bold bg-red-600 hover:bg-red-500 text-white rounded-xl transition-colors disabled:opacity-50">
              {deleteMut.isPending ? 'กำลังลบ...' : 'ยืนยันลบ'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  )
}

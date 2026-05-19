import { useState } from 'react'
import { Helmet } from 'react-helmet-async'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
import api from '@/utils/api'
import { avatarImageUrl } from '@/utils/imageUrl'

export default function ProfilePage() {
  const { user, isLoggedIn, logout, updateUser } = useAuth()
  const navigate = useNavigate()

  const [name, setName]         = useState(user?.name ?? '')
  const [phone, setPhone]       = useState(user?.phone ?? '')
  const [bizName, setBizName]   = useState(user?.business_name ?? '')
  const [avatar, setAvatar]     = useState(user?.avatar ?? '')
  const [curPass, setCurPass]   = useState('')
  const [newPass, setNewPass]   = useState('')
  const [showNew, setShowNew]   = useState(false)
  const [uploading, setUploading] = useState(false)
  const [saving, setSaving]     = useState(false)
  const [success, setSuccess]   = useState('')
  const [error, setError]       = useState('')

  if (!isLoggedIn) { navigate('/login', { state: { from: '/profile' } }); return null }

  async function handleAvatarUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    setError('')
    setSuccess('')
    const fd = new FormData()
    fd.append('file', file)
    try {
      const res = await api.post('/api/auth/upload.php', fd, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      setAvatar(res.data.filename)
    } catch (err: any) {
      setError(err?.response?.data?.error || 'อัปโหลดรูปโปรไฟล์ไม่สำเร็จ')
    } finally {
      setUploading(false)
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    setError(''); setSuccess('')
    setSaving(true)
    try {
      const r = await api.post('/api/auth/update_profile.php', {
        name, phone, business_name: bizName,
        password: curPass, new_password: newPass,
        avatar,
      })
      updateUser(r.data.user)
      setSuccess('บันทึกข้อมูลเรียบร้อยแล้ว')
      setCurPass(''); setNewPass('')
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { error?: string } } })?.response?.data?.error
      setError(msg ?? 'เกิดข้อผิดพลาด')
    } finally {
      setSaving(false)
    }
  }

  function handleLogout() {
    logout()
    navigate('/')
  }

  const typeBadge = user?.type === 'business'
    ? { label: 'ร้านค้า / ธุรกิจ', icon: 'fa-store', cls: 'bg-amber-100 text-amber-700' }
    : { label: 'สมาชิกทั่วไป',     icon: 'fa-user',  cls: 'bg-blue-100 text-blue-700' }

  return (
    <>
      <Helmet><title>โปรไฟล์ — UTTGO</title></Helmet>
      <div className="max-w-2xl mx-auto px-4 py-10">
        <h1 className="text-2xl font-bold mb-7">โปรไฟล์ของฉัน</h1>

        <div className="grid gap-6">
          {/* Profile card */}
          <div className="rounded-2xl border p-6 shadow-sm animate-fade-in" style={{ background: 'var(--card)', borderColor: 'var(--border)' }}>
            
            {/* Header Avatar and Info */}
            <div className="flex flex-col sm:flex-row items-center gap-5 mb-6 pb-6 border-b" style={{ borderColor: 'var(--border)' }}>
              <div className="relative group shrink-0">
                {avatar ? (
                  <img src={avatarImageUrl(avatar)} alt={user?.name} className="w-20 h-20 rounded-full object-cover border-2 border-slate-200 shadow-sm transition-all group-hover:brightness-90" />
                ) : (
                  <div className="w-20 h-20 rounded-full bg-blue-900 text-white flex items-center justify-center text-3xl font-bold border-2 border-blue-900 shadow-sm shrink-0">
                    {user?.name?.charAt(0).toUpperCase()}
                  </div>
                )}
                
                <label className="absolute inset-0 bg-black/45 rounded-full opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center text-white cursor-pointer text-[10px] font-semibold">
                  <i className="fas fa-camera text-sm mb-0.5 animate-bounce"></i>
                  <span>เปลี่ยนรูป</span>
                  <input type="file" accept="image/*" onChange={handleAvatarUpload} className="hidden" disabled={uploading} />
                </label>
                
                {uploading && (
                  <div className="absolute inset-0 bg-black/60 rounded-full flex items-center justify-center text-white text-xs font-bold animate-pulse">
                    <i className="fas fa-spinner fa-spin mr-1"></i>
                  </div>
                )}
                
                {avatar && !uploading && (
                  <button
                    type="button"
                    onClick={() => setAvatar('')}
                    className="absolute -top-1 -right-1 bg-red-500 hover:bg-red-600 text-white rounded-full p-1 shadow-md transition-all active:scale-90"
                    title="ลบรูปโปรไฟล์"
                  >
                    <i className="fas fa-times text-[10px] w-3.5 h-3.5 flex items-center justify-center"></i>
                  </button>
                )}
              </div>

              <div className="text-center sm:text-left flex-1 min-w-0">
                <div className="font-bold text-lg truncate">{user?.name}</div>
                <div className="text-sm truncate mb-2" style={{ color: 'var(--muted)' }}>{user?.email}</div>
                <span className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-lg ${typeBadge.cls}`}>
                  <i className={`fas ${typeBadge.icon}`}></i>
                  {typeBadge.label}
                </span>
              </div>
            </div>

            {success && (
              <div className="mb-5 px-4 py-3 rounded-lg bg-green-50 border border-green-200 text-green-700 text-sm flex items-center gap-2">
                <i className="fas fa-check-circle shrink-0"></i><span>{success}</span>
              </div>
            )}
            {error && (
              <div className="mb-5 px-4 py-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2">
                <i className="fas fa-exclamation-circle shrink-0"></i><span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1.5">ชื่อ-นามสกุล</label>
                <input type="text" value={name} onChange={e => setName(e.target.value)} required minLength={2}
                  className="w-full px-4 py-2.5 rounded-lg border text-sm outline-none focus:ring-2 focus:ring-blue-500 transition"
                  style={{ background: 'var(--bg)', borderColor: 'var(--border)', color: 'var(--fg)' }} />
              </div>

              {user?.type === 'business' && (
                <div>
                  <label className="block text-sm font-medium mb-1.5">ชื่อร้าน / ธุรกิจ</label>
                  <input type="text" value={bizName} onChange={e => setBizName(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-lg border text-sm outline-none focus:ring-2 focus:ring-blue-500 transition"
                    style={{ background: 'var(--bg)', borderColor: 'var(--border)', color: 'var(--fg)' }} />
                </div>
              )}

              <div>
                <label className="block text-sm font-medium mb-1.5">เบอร์โทรศัพท์</label>
                <input type="tel" value={phone} onChange={e => setPhone(e.target.value)} placeholder="0xx-xxx-xxxx"
                  className="w-full px-4 py-2.5 rounded-lg border text-sm outline-none focus:ring-2 focus:ring-blue-500 transition"
                  style={{ background: 'var(--bg)', borderColor: 'var(--border)', color: 'var(--fg)' }} />
              </div>

              <div className="border-t pt-4" style={{ borderColor: 'var(--border)' }}>
                <p className="text-sm font-semibold mb-3">เปลี่ยนรหัสผ่าน <span className="font-normal text-xs" style={{ color: 'var(--muted)' }}>(เว้นว่างถ้าไม่ต้องการเปลี่ยน)</span></p>
                <div className="space-y-3">
                  <input type="password" value={curPass} onChange={e => setCurPass(e.target.value)}
                    placeholder="รหัสผ่านปัจจุบัน"
                    className="w-full px-4 py-2.5 rounded-lg border text-sm outline-none focus:ring-2 focus:ring-blue-500 transition"
                    style={{ background: 'var(--bg)', borderColor: 'var(--border)', color: 'var(--fg)' }} />
                  <div className="relative">
                    <input type={showNew ? 'text' : 'password'} value={newPass} onChange={e => setNewPass(e.target.value)}
                      placeholder="รหัสผ่านใหม่ (อย่างน้อย 6 ตัว)"
                      className="w-full px-4 pr-10 py-2.5 rounded-lg border text-sm outline-none focus:ring-2 focus:ring-blue-500 transition"
                      style={{ background: 'var(--bg)', borderColor: 'var(--border)', color: 'var(--fg)' }} />
                    <button type="button" onClick={() => setShowNew(v => !v)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-sm" style={{ color: 'var(--muted)' }}>
                      <i className={`fas fa-eye${showNew ? '-slash' : ''}`}></i>
                    </button>
                  </div>
                </div>
              </div>

              <button type="submit" disabled={saving || uploading}
                className="w-full py-2.5 rounded-lg bg-blue-900 text-white font-semibold text-sm hover:bg-blue-800 disabled:opacity-60 transition flex items-center justify-center gap-2">
                {saving ? <><i className="fas fa-spinner fa-spin"></i> กำลังบันทึก...</> : <><i className="fas fa-save"></i> บันทึกข้อมูล</>}
              </button>
            </form>
          </div>

          {/* Business member quick links */}
          {user?.type === 'business' && (
            <div className="rounded-2xl border p-6 shadow-sm" style={{ background: 'var(--card)', borderColor: 'var(--border)' }}>
              <h3 className="font-bold mb-4 flex items-center gap-2">
                <i className="fas fa-store text-amber-600"></i> จัดการร้านค้าของคุณ
              </h3>
              <div className="space-y-2">
                <Link to="/member/listings"
                  className="flex items-center gap-3 px-4 py-3 rounded-xl border hover:bg-slate-50 transition text-sm font-medium"
                  style={{ borderColor: 'var(--border)' }}>
                  <i className="fas fa-list text-blue-600 w-5 text-center"></i>
                  <span>สถานที่ของฉัน</span>
                  <i className="fas fa-chevron-right ml-auto text-xs" style={{ color: 'var(--muted)' }}></i>
                </Link>
                <Link to="/member/listings/new"
                  className="flex items-center gap-3 px-4 py-3 rounded-xl border hover:bg-slate-50 transition text-sm font-medium"
                  style={{ borderColor: 'var(--border)' }}>
                  <i className="fas fa-plus-circle text-green-600 w-5 text-center"></i>
                  <span>เพิ่มสถานที่ใหม่</span>
                  <i className="fas fa-chevron-right ml-auto text-xs" style={{ color: 'var(--muted)' }}></i>
                </Link>
                <Link to="/advertising"
                  className="flex items-center gap-3 px-4 py-3 rounded-xl border hover:bg-slate-50 transition text-sm font-medium"
                  style={{ borderColor: 'var(--border)' }}>
                  <i className="fas fa-bullhorn text-amber-500 w-5 text-center"></i>
                  <span>แพ็กเกจโฆษณา & โปรโมทร้านค้า</span>
                  <i className="fas fa-chevron-right ml-auto text-xs" style={{ color: 'var(--muted)' }}></i>
                </Link>
              </div>
            </div>
          )}

          {/* Saved & logout */}
          <div className="rounded-2xl border p-6 shadow-sm" style={{ background: 'var(--card)', borderColor: 'var(--border)' }}>
            <h3 className="font-bold mb-4">ลิงก์ด่วน</h3>
            <div className="space-y-2">
              <Link to="/advertising"
                className="flex items-center gap-3 px-4 py-3 rounded-xl border hover:bg-slate-50 transition text-sm font-medium"
                style={{ borderColor: 'var(--border)' }}>
                <i className="fas fa-bullhorn text-amber-500 w-5 text-center"></i>
                <span>แพ็กเกจโฆษณา & โปรโมท</span>
                <i className="fas fa-chevron-right ml-auto text-xs" style={{ color: 'var(--muted)' }}></i>
              </Link>
              <Link to="/saved"
                className="flex items-center gap-3 px-4 py-3 rounded-xl border hover:bg-slate-50 transition text-sm font-medium"
                style={{ borderColor: 'var(--border)' }}>
                <i className="fas fa-bookmark text-blue-600 w-5 text-center"></i>
                <span>รายการบันทึกของฉัน</span>
                <i className="fas fa-chevron-right ml-auto text-xs" style={{ color: 'var(--muted)' }}></i>
              </Link>
            </div>
            <button onClick={handleLogout}
              className="mt-4 w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border border-red-200 text-red-600 hover:bg-red-50 transition text-sm font-medium">
              <i className="fas fa-sign-out-alt"></i> ออกจากระบบ
            </button>
          </div>
        </div>
      </div>
    </>
  )
}

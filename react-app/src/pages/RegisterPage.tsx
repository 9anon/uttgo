import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import { useAuth } from '@/context/AuthContext'

type MemberType = 'general' | 'business'

export default function RegisterPage() {
  const { register, isLoggedIn } = useAuth()
  const navigate = useNavigate()

  const [step, setStep]           = useState<1 | 2>(1)
  const [type, setType]           = useState<MemberType>('general')
  const [name, setName]           = useState('')
  const [email, setEmail]         = useState('')
  const [password, setPassword]   = useState('')
  const [phone, setPhone]         = useState('')
  const [bizName, setBizName]     = useState('')
  const [showPass, setShowPass]   = useState(false)
  const [error, setError]         = useState('')
  const [loading, setLoading]     = useState(false)

  if (isLoggedIn) { navigate('/', { replace: true }); return null }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await register({ name, email, password, type, phone, business_name: bizName })
      navigate('/', { replace: true })
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { error?: string } } })?.response?.data?.error
      setError(msg ?? 'เกิดข้อผิดพลาด กรุณาลองใหม่')
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <Helmet><title>สมัครสมาชิก — UTTGO</title></Helmet>
      <div className="min-h-[70vh] flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">
          <div className="rounded-2xl border shadow-sm p-8" style={{ background: 'var(--card)', borderColor: 'var(--border)' }}>
            <div className="text-center mb-8">
              <div className="w-14 h-14 rounded-2xl bg-blue-900 text-white flex items-center justify-center mx-auto mb-4 text-2xl">
                <i className="fas fa-user-plus"></i>
              </div>
              <h1 className="text-2xl font-bold">สมัครสมาชิก</h1>
              <p className="text-sm mt-1" style={{ color: 'var(--muted)' }}>สร้างบัญชีใหม่กับ UTTGO</p>
            </div>

            {/* Step 1: เลือกประเภท */}
            {step === 1 && (
              <div className="space-y-4">
                <p className="text-sm font-semibold text-center mb-4">เลือกประเภทสมาชิก</p>

                <button
                  onClick={() => { setType('general'); setStep(2) }}
                  className={`w-full flex items-start gap-4 p-4 rounded-xl border-2 text-left transition-all ${
                    type === 'general' ? 'border-blue-500 bg-blue-50' : 'border-slate-200 hover:border-blue-300'
                  }`}
                >
                  <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center shrink-0 text-lg">
                    <i className="fas fa-user"></i>
                  </div>
                  <div>
                    <div className="font-semibold text-sm">สมาชิกทั่วไป</div>
                    <div className="text-xs mt-0.5" style={{ color: 'var(--muted)' }}>บันทึกสถานที่ กดหัวใจ เขียนรีวิว</div>
                  </div>
                  <i className="fas fa-chevron-right ml-auto self-center text-sm" style={{ color: 'var(--muted)' }}></i>
                </button>

                <button
                  onClick={() => { setType('business'); setStep(2) }}
                  className={`w-full flex items-start gap-4 p-4 rounded-xl border-2 text-left transition-all ${
                    type === 'business' ? 'border-amber-500 bg-amber-50' : 'border-slate-200 hover:border-amber-300'
                  }`}
                >
                  <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0 text-lg">
                    <i className="fas fa-store"></i>
                  </div>
                  <div>
                    <div className="font-semibold text-sm">สมาชิกร้านค้า / ธุรกิจ</div>
                    <div className="text-xs mt-0.5" style={{ color: 'var(--muted)' }}>เพิ่ม/แก้ไขข้อมูลสถานที่ของคุณ</div>
                  </div>
                  <i className="fas fa-chevron-right ml-auto self-center text-sm" style={{ color: 'var(--muted)' }}></i>
                </button>

                <p className="text-center text-sm pt-2" style={{ color: 'var(--muted)' }}>
                  มีบัญชีแล้ว?{' '}
                  <Link to="/login" className="text-blue-700 font-semibold hover:underline">เข้าสู่ระบบ</Link>
                </p>
              </div>
            )}

            {/* Step 2: กรอกข้อมูล */}
            {step === 2 && (
              <>
                {/* Type badge */}
                <div className={`flex items-center gap-2 mb-6 px-3 py-2 rounded-lg text-sm font-medium ${
                  type === 'business' ? 'bg-amber-50 text-amber-700' : 'bg-blue-50 text-blue-700'
                }`}>
                  <i className={`fas ${type === 'business' ? 'fa-store' : 'fa-user'}`}></i>
                  <span>{type === 'business' ? 'สมาชิกร้านค้า / ธุรกิจ' : 'สมาชิกทั่วไป'}</span>
                  <button onClick={() => setStep(1)} className="ml-auto text-xs underline opacity-70 hover:opacity-100">เปลี่ยน</button>
                </div>

                {error && (
                  <div className="mb-5 px-4 py-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2">
                    <i className="fas fa-exclamation-circle shrink-0"></i>
                    <span>{error}</span>
                  </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-1.5">ชื่อ-นามสกุล</label>
                    <div className="relative">
                      <i className="fas fa-user absolute left-3 top-1/2 -translate-y-1/2 text-sm" style={{ color: 'var(--muted)' }}></i>
                      <input type="text" value={name} onChange={e => setName(e.target.value)} required minLength={2}
                        placeholder="ชื่อของคุณ"
                        className="w-full pl-10 pr-4 py-2.5 rounded-lg border text-sm outline-none focus:ring-2 focus:ring-blue-500 transition"
                        style={{ background: 'var(--bg)', borderColor: 'var(--border)', color: 'var(--fg)' }} />
                    </div>
                  </div>

                  {type === 'business' && (
                    <div>
                      <label className="block text-sm font-medium mb-1.5">ชื่อร้าน / ธุรกิจ</label>
                      <div className="relative">
                        <i className="fas fa-store absolute left-3 top-1/2 -translate-y-1/2 text-sm" style={{ color: 'var(--muted)' }}></i>
                        <input type="text" value={bizName} onChange={e => setBizName(e.target.value)} required minLength={2}
                          placeholder="ชื่อร้านหรือธุรกิจของคุณ"
                          className="w-full pl-10 pr-4 py-2.5 rounded-lg border text-sm outline-none focus:ring-2 focus:ring-blue-500 transition"
                          style={{ background: 'var(--bg)', borderColor: 'var(--border)', color: 'var(--fg)' }} />
                      </div>
                    </div>
                  )}

                  <div>
                    <label className="block text-sm font-medium mb-1.5">อีเมล</label>
                    <div className="relative">
                      <i className="fas fa-envelope absolute left-3 top-1/2 -translate-y-1/2 text-sm" style={{ color: 'var(--muted)' }}></i>
                      <input type="email" value={email} onChange={e => setEmail(e.target.value)} required
                        placeholder="your@email.com"
                        className="w-full pl-10 pr-4 py-2.5 rounded-lg border text-sm outline-none focus:ring-2 focus:ring-blue-500 transition"
                        style={{ background: 'var(--bg)', borderColor: 'var(--border)', color: 'var(--fg)' }} />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1.5">เบอร์โทรศัพท์ <span className="font-normal text-xs" style={{ color: 'var(--muted)' }}>(ไม่บังคับ)</span></label>
                    <div className="relative">
                      <i className="fas fa-phone absolute left-3 top-1/2 -translate-y-1/2 text-sm" style={{ color: 'var(--muted)' }}></i>
                      <input type="tel" value={phone} onChange={e => setPhone(e.target.value)}
                        placeholder="0xx-xxx-xxxx"
                        className="w-full pl-10 pr-4 py-2.5 rounded-lg border text-sm outline-none focus:ring-2 focus:ring-blue-500 transition"
                        style={{ background: 'var(--bg)', borderColor: 'var(--border)', color: 'var(--fg)' }} />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1.5">รหัสผ่าน</label>
                    <div className="relative">
                      <i className="fas fa-lock absolute left-3 top-1/2 -translate-y-1/2 text-sm" style={{ color: 'var(--muted)' }}></i>
                      <input type={showPass ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)}
                        required minLength={6} placeholder="อย่างน้อย 6 ตัวอักษร"
                        className="w-full pl-10 pr-10 py-2.5 rounded-lg border text-sm outline-none focus:ring-2 focus:ring-blue-500 transition"
                        style={{ background: 'var(--bg)', borderColor: 'var(--border)', color: 'var(--fg)' }} />
                      <button type="button" onClick={() => setShowPass(v => !v)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-sm" style={{ color: 'var(--muted)' }}>
                        <i className={`fas fa-eye${showPass ? '-slash' : ''}`}></i>
                      </button>
                    </div>
                  </div>

                  <button type="submit" disabled={loading}
                    className="w-full py-2.5 rounded-lg bg-blue-900 text-white font-semibold text-sm hover:bg-blue-800 disabled:opacity-60 transition flex items-center justify-center gap-2 mt-2">
                    {loading ? <><i className="fas fa-spinner fa-spin"></i> กำลังสมัคร...</> : 'สมัครสมาชิก'}
                  </button>
                </form>

                <p className="text-center text-sm mt-5" style={{ color: 'var(--muted)' }}>
                  มีบัญชีแล้ว?{' '}
                  <Link to="/login" className="text-blue-700 font-semibold hover:underline">เข้าสู่ระบบ</Link>
                </p>
              </>
            )}
          </div>
        </div>
      </div>
    </>
  )
}

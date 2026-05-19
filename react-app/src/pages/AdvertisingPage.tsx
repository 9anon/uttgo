import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Helmet } from 'react-helmet-async'
import api from '@/utils/api'
import Spinner from '@/components/ui/Spinner'
import { useSiteSettings } from '@/hooks/useSiteSettings'
import { useAuth } from '@/context/AuthContext'
import { Link } from 'react-router-dom'

interface AdPackage {
  id: number
  name: string
  description: string
  price: number
  duration_value: number
  duration_unit: 'day' | 'month'
  options: string[]
}

const ALL_OPTIONS = [
  { key: 'pin', label: 'ปักหมุดสัญลักษณ์แนะนำ (Pin Featured)', icon: 'fa-star', desc: 'สถานที่ของคุณจะอยู่อันดับต้น ๆ และได้รับตราสัญลักษณ์แนะนำรูปดาวสีเหลืองทอง' },
  { key: 'banner', label: 'แบนเนอร์ภาพโฆษณา (Large Ad Banner)', icon: 'fa-image', desc: 'อัปโหลดภาพแบนเนอร์โฆษณาขนาดใหญ่โปรโมทใจกลางหน้าแรกของ UTTGO' },
  { key: 'stats', label: 'ระบบวิเคราะห์สถิติคนเข้าชม (Views Dashboard)', icon: 'fa-line-chart', desc: 'หน้าสรุปแดชบอร์ดสถิติจำนวนคนเข้าชมกราฟข้อมูลเรียลไทม์เจาะลึกเฉพาะสถานที่' }
]

export default function AdvertisingPage() {
  const { isLoggedIn, token } = useAuth()
  const [selectedPack, setSelectedPack] = useState<AdPackage | null>(null)
  const { data: settings } = useSiteSettings()

  // Form and upload states
  const [targetName, setTargetName] = useState<string>('')
  const [slipFile, setSlipFile] = useState<File | null>(null)
  const [slipPreview, setSlipPreview] = useState<string>('')
  const [submitting, setSubmitting] = useState<boolean>(false)
  const [successOrderId, setSuccessOrderId] = useState<number | null>(null)

  const { data: packages, isLoading } = useQuery<AdPackage[]>({
    queryKey: ['ad-packages'],
    queryFn: () => api.get('/api/ad_packages.php').then(r => r.data)
  })

  async function handleSlipUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return

    // Validate size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      alert('ขนาดไฟล์ต้องไม่เกิน 5MB')
      return
    }

    // Validate type
    const ext = file.name.split('.').pop()?.toLowerCase() ?? ''
    if (!['jpg', 'jpeg', 'png', 'webp', 'gif'].includes(ext)) {
      alert('รองรับเฉพาะไฟล์รูปภาพ (JPG, PNG, WEBP, GIF)')
      return
    }

    setSlipFile(file)
    const localUrl = URL.createObjectURL(file)
    setSlipPreview(localUrl)
  }

  async function handleOrderSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!selectedPack) return
    if (!slipFile) {
      alert('กรุณาอัปโหลดสลิปหลักฐานการโอนเงิน')
      return
    }
    if (!targetName.trim()) {
      alert('กรุณาระบุชื่อร้านค้า หรือ ลิงก์ร้านค้าของคุณ')
      return
    }

    setSubmitting(true)
    let uploadedFilename = ''
    try {
      const formData = new FormData()
      formData.append('file', slipFile)

      const uploadRes = await api.post(`/api/upload_slip.php?_token=${token}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 60000 // 60 seconds timeout specifically for file upload
      })
      uploadedFilename = uploadRes.data.filename
    } catch (err: any) {
      alert(err.response?.data?.error || 'อัปโหลดสลิปไม่สำเร็จ กรุณาลองใหม่อีกครั้ง')
      setSubmitting(false)
      return
    }

    try {
      const res = await api.post('/api/purchase_package.php', {
        package_id: selectedPack.id,
        slip_image: uploadedFilename,
        target_name: targetName,
        _token: token
      }, {
        timeout: 30000 // 30 seconds timeout for purchase registration
      })
      if (res.data.ok) {
        setSuccessOrderId(res.data.order_id)
        setSlipFile(null)
        setSlipPreview('')
        setTargetName('')
      }
    } catch (err: any) {
      alert(err.response?.data?.error || 'บันทึกข้อมูลไม่สำเร็จ กรุณาลองใหม่อีกครั้ง')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
      <Helmet><title>ลงโฆษณา & แพ็กเกจโปรโมท — UTTGO</title></Helmet>
      
      {/* Hero Section */}
      <div className="bg-slate-900 text-white relative overflow-hidden py-16 md:py-24">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(30,58,138,0.4),transparent_50%)]"></div>
        <div className="max-w-7xl mx-auto px-4 relative text-center">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-blue-500/20 text-blue-300 mb-4">
            <i className="fas fa-bullhorn text-[10px]"></i> UTTGO ADVERTISING
          </span>
          <h1 className="text-3xl md:text-5xl font-black tracking-tight mb-4 leading-tight">
            เพิ่มยอดขายและโปรโมทร้านค้าของคุณ
          </h1>
          <p className="text-base md:text-lg text-slate-300 max-w-2xl mx-auto leading-relaxed">
            เลือกแพ็กเกจโฆษณาที่เหมาะกับธุรกิจของคุณเพื่อเข้าถึงผู้คนในจังหวัดอุตรดิตถ์นับหมื่นคนต่อวันได้อย่างเจาะจง
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-12 md:py-16">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-3">
            <Spinner />
            <span className="text-sm text-slate-500">กำลังโหลดแพ็กเกจราคาโปรโมชั่น...</span>
          </div>
        ) : !packages || packages.length === 0 ? (
          <div className="text-center py-16 border rounded-2xl bg-slate-50 p-10 max-w-lg mx-auto">
            <i className="fas fa-info-circle text-3xl text-slate-400 mb-3 block"></i>
            <p className="font-semibold text-slate-700">อยู่ระหว่างการปรับปรุงระบบแพ็กเกจ</p>
            <p className="text-sm text-slate-500 mt-1 leading-relaxed">สนใจโปรโมทหรือลงโฆษณา กรุณาติดต่อเราโดยตรงที่ช่องทางด้านล่าง</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
            {packages.map((p, idx) => {
              const isBestSeller = idx === 1 // Set the middle package as bestseller/recommended
              return (
                <div
                  key={p.id}
                  className={`relative bg-white rounded-3xl border flex flex-col justify-between transition-all hover:-translate-y-1 hover:shadow-lg ${
                    isBestSeller
                      ? 'border-blue-600 shadow-md ring-4 ring-blue-600/10'
                      : 'border-slate-200 shadow-sm'
                  }`}
                >
                  {isBestSeller && (
                    <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-blue-600 text-white text-[10px] font-black uppercase tracking-wider px-3.5 py-1 rounded-full shadow-md">
                      แนะนำสุดคุ้ม 🔥
                    </span>
                  )}

                  <div className="p-8">
                    {/* Header */}
                    <div className="mb-6">
                      <h3 className="text-xl font-bold text-slate-900 leading-snug mb-2">{p.name}</h3>
                      <p className="text-xs text-slate-500 leading-relaxed min-h-[2.5rem]">{p.description}</p>
                    </div>

                    {/* Price */}
                    <div className="border-y border-slate-100 py-5 mb-6 flex items-baseline gap-1">
                      <span className="text-3xl md:text-4xl font-black text-slate-900">{p.price.toLocaleString()}</span>
                      <span className="text-slate-500 text-xs font-semibold">บาท / {p.duration_value} {p.duration_unit === 'day' ? 'วัน' : 'เดือน'}</span>
                    </div>

                    {/* Options list */}
                    <div className="space-y-4">
                      <span className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider">สิทธิ์ประโยชน์ที่ได้รับ</span>
                      {ALL_OPTIONS.map(opt => {
                        const isIncluded = p.options.includes(opt.key)
                        return (
                          <div key={opt.key} className={`flex gap-3 text-xs leading-relaxed ${isIncluded ? 'text-slate-700' : 'text-slate-300 line-through opacity-70'}`}>
                            <div className="mt-0.5">
                              {isIncluded ? (
                                <div className="w-5 h-5 rounded-full bg-emerald-50 text-emerald-600 border border-emerald-200 flex items-center justify-center shrink-0">
                                  <i className="fas fa-check text-[9px]"></i>
                                </div>
                              ) : (
                                <div className="w-5 h-5 rounded-full bg-slate-50 text-slate-300 border border-slate-200 flex items-center justify-center shrink-0">
                                  <i className="fas fa-times text-[9px]"></i>
                                </div>
                              )}
                            </div>
                            <div>
                              <span className={`font-bold ${isIncluded ? 'text-slate-900' : ''}`}>{opt.label}</span>
                              <p className="text-[11px] text-slate-400 mt-0.5">{opt.desc}</p>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="p-8 pt-0">
                    <button
                      onClick={() => setSelectedPack(p)}
                      className={`w-full py-3.5 rounded-2xl font-bold text-sm transition-all flex items-center justify-center gap-2 text-center ${
                        isBestSeller
                          ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-md shadow-blue-500/20 active:scale-95'
                          : 'bg-slate-100 hover:bg-slate-200 text-slate-800 active:scale-95'
                      }`}
                    >
                      <i className="fas fa-shopping-cart"></i> ซื้อแพ็กเกจโฆษณา
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {/* FAQ Contact info */}
        <div className="max-w-3xl mx-auto rounded-3xl border p-8 md:p-10 shadow-sm text-center" style={{ background: 'var(--card)', borderColor: 'var(--border)' }}>
          <i className="fas fa-comments text-4xl text-blue-900 mb-4 block"></i>
          <h3 className="text-xl font-bold mb-3">ต้องการข้อมูลโฆษณาเพิ่มเติมใช่หรือไม่?</h3>
          <p className="text-sm leading-relaxed mb-6" style={{ color: 'var(--muted)' }}>
            ทีมงาน UTTGO ยินดีให้คำแนะนำปรึกษาการทำโฆษณา แบนเนอร์ หรือการปักหมุดจัดทำแคมเปญส่งเสริมการท่องเที่ยวเพื่อเพิ่มโอกาสทางธุรกิจของท่าน
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <a
              href="https://www.facebook.com/uttgo"
              target="_blank"
              rel="noreferrer"
              className="px-6 py-3 rounded-2xl bg-blue-900 hover:bg-blue-800 text-white text-sm font-bold shadow-sm transition active:scale-95 flex items-center justify-center gap-2"
            >
              <i className="fab fa-facebook"></i> ติดต่อทาง Facebook Fanpage
            </a>
            <a
              href="mailto:ads@uttgo.com"
              className="px-6 py-3 rounded-2xl border hover:bg-slate-50 text-sm font-bold transition active:scale-95 flex items-center justify-center gap-2"
              style={{ borderColor: 'var(--border)' }}
            >
              <i className="fas fa-envelope"></i> ติดต่อทางอีเมล: ads@uttgo.com
            </a>
          </div>
        </div>
      </div>

      {/* Payment Instructions Modal */}
      {selectedPack && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl border border-slate-100 shadow-2xl max-w-md w-full overflow-hidden animate-scale-in">
            {/* Modal Header */}
            <div className="bg-slate-900 text-white p-6 relative">
              <button 
                onClick={() => {
                  setSelectedPack(null)
                  setSuccessOrderId(null)
                  setSlipFile(null)
                  setSlipPreview('')
                  setTargetName('')
                }}
                className="absolute right-4 top-4 text-slate-400 hover:text-white transition-colors"
              >
                <i className="fas fa-times text-lg"></i>
              </button>
              <span className="text-[10px] bg-blue-500/20 text-blue-300 font-bold uppercase tracking-wider px-2.5 py-1 rounded-full mb-2 inline-block">
                ขั้นตอนการซื้อแพ็กเกจ
              </span>
              <h3 className="text-xl font-bold">{selectedPack.name}</h3>
              <p className="text-xs text-slate-300 mt-1">ราคาเพียง <span className="text-yellow-400 font-bold text-sm">{selectedPack.price.toLocaleString()}</span> บาท</p>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto max-h-[75vh]">
              {successOrderId ? (
                /* Success View */
                <div className="text-center py-6 space-y-4">
                  <div className="w-16 h-16 bg-emerald-100 border border-emerald-200 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-md animate-bounce">
                    <i className="fas fa-check text-2xl animate-pulse"></i>
                  </div>
                  <h4 className="text-lg font-bold text-slate-800">ส่งหลักฐานสำเร็จแล้ว! 🎉</h4>
                  <p className="text-xs text-slate-500 leading-relaxed max-w-sm mx-auto">
                    ระบบได้รับข้อมูลการชำระเงินและรูปสลิปของคุณเรียบร้อยแล้ว แอดมินจะรีบทำการตรวจสอบยอดเงินและกดยืนยันเพื่อเปิดใช้งานแพ็กเกจให้คุณโดยเร็วที่สุด
                  </p>
                  <button
                    onClick={() => {
                      setSelectedPack(null)
                      setSuccessOrderId(null)
                    }}
                    className="w-full mt-4 py-3 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-md transition active:scale-95"
                  >
                    ตกลง
                  </button>
                </div>
              ) : !isLoggedIn ? (
                /* Not Logged In View */
                <div className="text-center py-8 space-y-4">
                  <div className="w-16 h-16 bg-blue-50 border border-blue-100 text-blue-900 rounded-full flex items-center justify-center mx-auto shadow-sm">
                    <i className="fas fa-lock text-xl"></i>
                  </div>
                  <h4 className="text-base font-bold text-slate-800">กรุณาเข้าสู่ระบบก่อน</h4>
                  <p className="text-xs text-slate-500 leading-relaxed max-w-sm mx-auto">
                    โปรดเข้าสู่ระบบสมาชิกของคุณเพื่อทำการอัปโหลดสลิปหลักฐานการโอนเงินและระบุร้านค้าที่จะทำการซื้อแพ็กเกจโฆษณา
                  </p>
                  <div className="flex flex-col gap-2 pt-2">
                    <Link
                      to="/login"
                      className="w-full py-3.5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white text-center font-bold text-sm shadow-md transition active:scale-95 block"
                    >
                      เข้าสู่ระบบสมาชิก
                    </Link>
                    <button
                      onClick={() => setSelectedPack(null)}
                      className="w-full py-3 rounded-2xl border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold text-xs transition active:scale-95"
                    >
                      ยกเลิก
                    </button>
                  </div>
                </div>
              ) : (
                /* Logged In & Payment Form View */
                <form onSubmit={handleOrderSubmit} className="space-y-4">
                  {/* Step 1: Transfer Bank details */}
                  {settings?.payment_bank_name ? (
                    <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4">
                      <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider block mb-2">ขั้นตอนที่ 1: โอนเงินชำระค่าบริการ</span>
                      
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 rounded-xl bg-blue-900 text-white flex items-center justify-center shrink-0 shadow-sm">
                          <i className="fas fa-university text-base"></i>
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="font-bold text-sm text-slate-900 leading-tight mb-0.5">{settings.payment_bank_name}</div>
                          <div className="text-[11px] text-slate-500 mb-2">ชื่อบัญชี: {settings.payment_account_name}</div>
                          
                          {/* Account Number Box */}
                          <div className="flex items-center justify-between gap-2 bg-white border rounded-xl px-3 py-1.5">
                            <span className="font-mono font-bold text-sm text-slate-800 tracking-wider">{settings.payment_account_number}</span>
                            <button
                              type="button"
                              onClick={() => {
                                navigator.clipboard.writeText(settings.payment_account_number)
                                alert('คัดลอกเลขบัญชีเรียบร้อยแล้ว!')
                              }}
                              className="text-[11px] font-semibold text-blue-600 hover:text-blue-700 hover:underline flex items-center gap-1 active:scale-95"
                            >
                              <i className="fas fa-copy"></i> คัดลอก
                            </button>
                          </div>
                        </div>
                      </div>

                      {settings.payment_promptpay && (
                        <div className="mt-3 pt-3 border-t border-slate-200/60 flex items-center justify-between text-xs">
                          <span className="font-semibold text-slate-500"><i className="fas fa-qrcode text-amber-500 mr-1"></i> พร้อมเพย์ (PromptPay)</span>
                          <span className="font-mono font-bold text-slate-800">{settings.payment_promptpay}</span>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4 text-center">
                      <span className="text-[10px] text-slate-400 font-bold block mb-1">ยังไม่ได้ตั้งค่าข้อมูลบัญชี</span>
                      <p className="text-xs text-slate-500">กรุณาติดต่อแอดมินโดยตรงเพื่อขอรับเลขที่บัญชีรับโอนเงิน</p>
                    </div>
                  )}

                  {/* Step 2: Target Shop / Listing Name */}
                  <div className="space-y-1">
                    <label className="block text-xs font-bold text-slate-700">
                      ขั้นตอนที่ 2: ชื่อร้านค้า / สถานที่โฆษณาของคุณ <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={targetName}
                      onChange={e => setTargetName(e.target.value)}
                      placeholder="ระบุชื่อร้านค้า หรือ ลิงก์ร้านที่ต้องการโปรโมท"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-blue-400 outline-none"
                    />
                  </div>

                  {/* Step 3: Slip Receipt Upload */}
                  <div className="space-y-1">
                    <label className="block text-xs font-bold text-slate-700">
                      ขั้นตอนที่ 3: อัปโหลดภาพสลิปหลักฐานโอนเงิน <span className="text-red-500">*</span>
                    </label>

                    {slipPreview ? (
                      /* Slip uploaded preview */
                      <div className="relative rounded-2xl border border-slate-200 overflow-hidden bg-slate-100 max-h-48 flex items-center justify-center p-2">
                        <img 
                          src={slipPreview} 
                          alt="Slip Receipt" 
                          className="max-h-40 max-w-full object-contain rounded shadow-sm"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            setSlipFile(null)
                            setSlipPreview('')
                          }}
                          className="absolute top-2 right-2 w-8 h-8 rounded-full bg-red-600 hover:bg-red-700 text-white flex items-center justify-center shadow transition-colors"
                        >
                          <i className="fas fa-trash text-xs"></i>
                        </button>
                      </div>
                    ) : (
                      /* File upload container */
                      <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-slate-300 rounded-2xl cursor-pointer bg-slate-50 hover:bg-slate-100 transition-colors">
                        <div className="flex flex-col items-center justify-center pt-5 pb-6">
                          {submitting ? (
                            <>
                              <i className="fas fa-circle-notch fa-spin text-2xl text-blue-500 mb-2"></i>
                              <p className="text-xs text-slate-500">กำลังประมวลผลรูปภาพ...</p>
                            </>
                          ) : (
                            <>
                              <i className="fas fa-cloud-upload-alt text-2xl text-slate-400 mb-2"></i>
                              <p className="text-xs font-semibold text-slate-600">คลิกเพื่อเลือกไฟล์ หรือลากสลิปมาวาง</p>
                              <p className="text-[10px] text-slate-400 mt-1">ไฟล์รูปภาพ (JPG, PNG, WEBP)</p>
                            </>
                          )}
                        </div>
                        <input 
                          type="file" 
                          accept="image/*" 
                          disabled={submitting} 
                          onChange={handleSlipUpload} 
                          className="hidden" 
                        />
                      </label>
                    )}
                  </div>

                  {/* Alert Info payment proof notice box */}
                  <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 text-xs text-amber-800 space-y-1">
                    <div className="font-bold flex items-center gap-1.5 text-amber-900">
                      <i className="fas fa-info-circle text-amber-600"></i> ขั้นตอนการแจ้งตรวจสอบความถูกต้อง
                    </div>
                    <p className="leading-relaxed">
                      แอดมินจะทำการตรวจสอบยอดเงินที่โอนเข้ามาภายใน 24 ชม. และกดอนุมัติสิทธิ์ให้แพ็กเกจของคุณทำสัญลักษณ์แนะนำ (Pin Highlight) หรือเปิดระบบแบนเนอร์/สถิติโดยทันทีครับ
                    </p>
                  </div>

                  {/* Form Actions */}
                  <div className="flex flex-col gap-2 pt-2">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full py-3.5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm transition-all flex items-center justify-center gap-2 text-center shadow-lg shadow-blue-500/20 active:scale-95 disabled:opacity-60"
                    >
                      {submitting ? (
                        <>
                          <i className="fas fa-circle-notch fa-spin"></i> กำลังบันทึกข้อมูล...
                        </>
                      ) : (
                        <>
                          <i className="fas fa-check-circle"></i> ส่งหลักฐานการโอนเงิน
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedPack(null)}
                      className="w-full py-3 rounded-2xl border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold text-xs transition active:scale-95"
                    >
                      ยกเลิก
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  )
}

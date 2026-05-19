import { useEffect, useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import adminApi from '../adminApi'
import { defaultSiteSettings, type SiteSettings } from '@/types/settings'

const textFields: { key: keyof SiteSettings; label: string; placeholder?: string; type?: string }[] = [
  { key: 'site_name', label: 'ชื่อเว็บไซต์' },
  { key: 'site_tagline', label: 'สโลแกน' },
  { key: 'site_description', label: 'คำอธิบายเว็บไซต์' },
  { key: 'copyright', label: 'ข้อความลิขสิทธิ์' },
  { key: 'contact_email', label: 'อีเมลติดต่อ', type: 'email' },
  { key: 'contact_phone', label: 'เบอร์ติดต่อ' },
  { key: 'contact_address', label: 'ที่อยู่ / พื้นที่ให้บริการ' },
  { key: 'fb_url', label: 'Facebook URL', type: 'url' },
  { key: 'line_url', label: 'LINE URL', type: 'url' },
  { key: 'ig_url', label: 'Instagram URL', type: 'url' },
  { key: 'youtube_url', label: 'YouTube URL', type: 'url' },
  { key: 'meta_title', label: 'SEO Title' },
  { key: 'meta_description', label: 'SEO Description' },
]

const colorFields: { key: keyof SiteSettings; label: string }[] = [
  { key: 'color_primary', label: 'สีหลัก' },
  { key: 'color_secondary', label: 'สีรอง' },
  { key: 'color_accent', label: 'สีเน้น' },
]

const normalizeColor = (value: string, fallback: string) => (
  /^#[0-9a-fA-F]{6}$/.test(value) ? value : fallback
)

export default function AdminSettingsPage() {
  const qc = useQueryClient()
  const [form, setForm] = useState<SiteSettings>(defaultSiteSettings)
  const [saved, setSaved] = useState(false)

  const { data, isLoading, isError } = useQuery<SiteSettings>({
    queryKey: ['admin-settings'],
    queryFn: () => adminApi.get('/api/admin/settings.php').then(r => ({ ...defaultSiteSettings, ...r.data })),
  })

  useEffect(() => {
    if (data) setForm(data)
  }, [data])

  const saveMut = useMutation({
    mutationFn: (payload: SiteSettings) => adminApi.put('/api/admin/settings.php', payload),
    onSuccess: () => {
      setSaved(true)
      qc.invalidateQueries({ queryKey: ['admin-settings'] })
      qc.invalidateQueries({ queryKey: ['site-settings'] })
      window.setTimeout(() => setSaved(false), 2500)
    },
  })

  const seoTitle = useMemo(() => form.meta_title.trim() || `${form.site_name} — ${form.site_tagline}`, [form])

  function updateField(key: keyof SiteSettings, value: string) {
    setForm(current => ({ ...current, [key]: value }))
  }

  if (isLoading) {
    return <div className="flex items-center justify-center h-64"><i className="fa fa-circle-o-notch fa-spin text-2xl text-blue-500"></i></div>
  }

  if (isError) {
    return <div className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-lg px-4 py-3">โหลดข้อมูลตั้งค่าไม่สำเร็จ</div>
  }

  return (
    <form
      onSubmit={e => { e.preventDefault(); saveMut.mutate(form) }}
      className="max-w-5xl space-y-6"
    >
      <div className="flex items-start gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 ">
            <i className="fa fa-cog mr-2 text-blue-500"></i>ตั้งค่าเว็บไซต์
          </h1>
          <p className="text-slate-500  text-sm mt-1">จัดการชื่อเว็บไซต์ สีธีม ข้อมูลติดต่อ และ SEO พื้นฐาน</p>
        </div>
        <button
          type="submit"
          disabled={saveMut.isPending}
          className="ml-auto inline-flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium rounded-lg transition-colors disabled:opacity-60"
        >
          <i className={`fa ${saveMut.isPending ? 'fa-circle-o-notch fa-spin' : 'fa-floppy-o'}`}></i>
          บันทึกการตั้งค่า
        </button>
      </div>

      {(saved || saveMut.isError) && (
        <div className={`text-sm rounded-lg px-4 py-3 border ${saved ? 'bg-green-50 border-green-100 text-green-700' : 'bg-red-50 border-red-100 text-red-700'}`}>
          {saved ? 'บันทึกการตั้งค่าเรียบร้อยแล้ว' : 'บันทึกไม่สำเร็จ กรุณาลองใหม่'}
        </div>
      )}

      <section className="grid lg:grid-cols-[1fr_320px] gap-5">
        <div className="bg-white  rounded-2xl shadow-sm border border-slate-200  p-5 space-y-4">
          <h2 className="font-semibold text-slate-800 ">ข้อมูลหลัก</h2>
          {textFields.slice(0, 7).map(field => (
            <label key={field.key} className="block">
              <span className="block text-sm font-medium text-slate-600  mb-1.5">{field.label}</span>
              {field.key === 'site_description' || field.key === 'contact_address' ? (
                <textarea
                  value={form[field.key]}
                  onChange={e => updateField(field.key, e.target.value)}
                  rows={3}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200  bg-white  text-slate-800  text-sm outline-none focus:ring-2 focus:ring-blue-400"
                />
              ) : (
                <input
                  type={field.type ?? 'text'}
                  value={form[field.key]}
                  onChange={e => updateField(field.key, e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200  bg-white  text-slate-800  text-sm outline-none focus:ring-2 focus:ring-blue-400"
                />
              )}
            </label>
          ))}
        </div>

        <div className="space-y-5">
          <div className="bg-white  rounded-2xl shadow-sm border border-slate-200  p-5 space-y-4">
            <h2 className="font-semibold text-slate-800 ">ธีมสี</h2>
            {colorFields.map(field => (
              <label key={field.key} className="flex items-center justify-between gap-3">
                <span className="text-sm font-medium text-slate-600 ">{field.label}</span>
                <span className="flex items-center gap-2">
                  <input
                    type="color"
                    value={normalizeColor(form[field.key], defaultSiteSettings[field.key])}
                    onChange={e => updateField(field.key, e.target.value)}
                    className="h-9 w-12 rounded border border-slate-200  bg-transparent"
                  />
                  <input
                    value={form[field.key]}
                    onChange={e => updateField(field.key, e.target.value)}
                    className="w-24 px-2 py-1.5 rounded-lg border border-slate-200  bg-white  text-slate-800  text-xs outline-none focus:ring-2 focus:ring-blue-400"
                  />
                </span>
              </label>
            ))}
            <div className="rounded-xl p-4 text-white" style={{ background: `linear-gradient(135deg, ${form.color_primary}, ${form.color_secondary})` }}>
              <p className="font-semibold">{form.site_name || 'Site Name'}</p>
              <p className="text-sm opacity-90">{form.site_tagline || 'Site tagline'}</p>
              <span className="inline-block mt-3 px-2.5 py-1 rounded-full text-xs font-medium" style={{ background: form.color_accent }}>Preview</span>
            </div>
          </div>

          <div className="bg-white  rounded-2xl shadow-sm border border-slate-200  p-5">
            <h2 className="font-semibold text-slate-800  mb-2">SEO Preview</h2>
            <p className="text-blue-700  text-sm font-medium line-clamp-2">{seoTitle}</p>
            <p className="text-green-700  text-xs mt-1">uttaradit.guide</p>
            <p className="text-slate-500  text-xs mt-1 line-clamp-3">{form.meta_description || form.site_description}</p>
          </div>
        </div>
      </section>

      <section className="grid md:grid-cols-2 gap-5">
        <div className="bg-white  rounded-2xl shadow-sm border border-slate-200  p-5 space-y-4">
          <h2 className="font-semibold text-slate-800 ">โซเชียล</h2>
          {textFields.slice(7, 11).map(field => (
            <label key={field.key} className="block">
              <span className="block text-sm font-medium text-slate-600  mb-1.5">{field.label}</span>
              <input
                type={field.type ?? 'text'}
                value={form[field.key]}
                onChange={e => updateField(field.key, e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200  bg-white  text-slate-800  text-sm outline-none focus:ring-2 focus:ring-blue-400"
              />
            </label>
          ))}
        </div>

        <div className="bg-white  rounded-2xl shadow-sm border border-slate-200  p-5 space-y-4">
          <h2 className="font-semibold text-slate-800 ">SEO</h2>
          {textFields.slice(11).map(field => (
            <label key={field.key} className="block">
              <span className="block text-sm font-medium text-slate-600  mb-1.5">{field.label}</span>
              {field.key === 'meta_description' ? (
                <textarea
                  value={form[field.key]}
                  onChange={e => updateField(field.key, e.target.value)}
                  rows={4}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200  bg-white  text-slate-800  text-sm outline-none focus:ring-2 focus:ring-blue-400"
                />
              ) : (
                <input
                  value={form[field.key]}
                  onChange={e => updateField(field.key, e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200  bg-white  text-slate-800  text-sm outline-none focus:ring-2 focus:ring-blue-400"
                />
              )}
            </label>
          ))}
        </div>
      </section>

      <section className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5 space-y-4">
        <div className="flex items-center gap-2 pb-2 border-b">
          <i className="fa fa-clock-o text-blue-500 text-lg"></i>
          <h2 className="font-semibold text-slate-800 text-base">ตั้งค่า Session การเข้าสู่ระบบ</h2>
        </div>
        <p className="text-xs text-slate-400">กำหนดระยะเวลาที่ token ยังคงใช้งานได้หลังจากเข้าสู่ระบบ — มีผลกับการ login ครั้งถัดไปเท่านั้น ไม่กระทบ session ที่ active อยู่</p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="block text-sm font-medium text-slate-600">
              <i className="fa fa-user-secret mr-1.5 text-slate-400"></i>ระยะเวลา Session ผู้ดูแลระบบ (Admin)
            </label>
            <select
              value={form.session_expire_admin}
              onChange={e => updateField('session_expire_admin', e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-slate-800 text-sm outline-none focus:ring-2 focus:ring-blue-400"
            >
              <option value="1">1 วัน</option>
              <option value="3">3 วัน</option>
              <option value="7">7 วัน (1 สัปดาห์)</option>
              <option value="14">14 วัน (2 สัปดาห์)</option>
              <option value="30">30 วัน (1 เดือน)</option>
              <option value="60">60 วัน (2 เดือน)</option>
              <option value="90">90 วัน (3 เดือน)</option>
            </select>
            <p className="text-xs text-slate-400">ปัจจุบัน: {form.session_expire_admin} วัน — Admin จะถูก logout อัตโนมัติเมื่อครบกำหนด</p>
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-slate-600">
              <i className="fa fa-users mr-1.5 text-slate-400"></i>ระยะเวลา Session สมาชิก (User)
            </label>
            <select
              value={form.session_expire_user}
              onChange={e => updateField('session_expire_user', e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-slate-800 text-sm outline-none focus:ring-2 focus:ring-blue-400"
            >
              <option value="1">1 วัน</option>
              <option value="3">3 วัน</option>
              <option value="7">7 วัน (1 สัปดาห์)</option>
              <option value="14">14 วัน (2 สัปดาห์)</option>
              <option value="30">30 วัน (1 เดือน)</option>
              <option value="60">60 วัน (2 เดือน)</option>
              <option value="90">90 วัน (3 เดือน)</option>
              <option value="180">180 วัน (6 เดือน)</option>
              <option value="365">365 วัน (1 ปี)</option>
            </select>
            <p className="text-xs text-slate-400">ปัจจุบัน: {form.session_expire_user} วัน — สมาชิกจะถูก logout อัตโนมัติเมื่อครบกำหนด</p>
          </div>
        </div>
      </section>

      <section className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5 space-y-4">
        <div className="flex items-center gap-2 pb-2 border-b">
          <i className="fa fa-university text-blue-500 text-lg"></i>
          <h2 className="font-semibold text-slate-800 text-base">ข้อมูลบัญชีธนาคารสำหรับรับเงินโฆษณา</h2>
        </div>
        <p className="text-xs text-slate-400">ระบุข้อมูลบัญชีสำหรับการโอนเงินชำระค่าแพ็กเกจ เพื่อแสดงให้สมาชิกเห็นในขั้นตอนการสั่งซื้อโฆษณา</p>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <label className="block">
            <span className="block text-sm font-medium text-slate-600 mb-1.5">ชื่อธนาคาร</span>
            <input
              type="text"
              value={form.payment_bank_name}
              onChange={e => updateField('payment_bank_name', e.target.value)}
              placeholder="เช่น ธนาคารกสิกรไทย (KBANK)"
              className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-slate-800 text-sm outline-none focus:ring-2 focus:ring-blue-400"
            />
          </label>
          
          <label className="block">
            <span className="block text-sm font-medium text-slate-600 mb-1.5">ชื่อบัญชี</span>
            <input
              type="text"
              value={form.payment_account_name}
              onChange={e => updateField('payment_account_name', e.target.value)}
              placeholder="เช่น นายอุดมสุข ไกด์เหนือ"
              className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-slate-800 text-sm outline-none focus:ring-2 focus:ring-blue-400"
            />
          </label>
          
          <label className="block">
            <span className="block text-sm font-medium text-slate-600 mb-1.5">เลขที่บัญชี</span>
            <input
              type="text"
              value={form.payment_account_number}
              onChange={e => updateField('payment_account_number', e.target.value)}
              placeholder="เช่น 123-4-56789-0"
              className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-slate-800 text-sm outline-none focus:ring-2 focus:ring-blue-400"
            />
          </label>
          
          <label className="block">
            <span className="block text-sm font-medium text-slate-600 mb-1.5">เบอร์พร้อมเพย์ (PromptPay)</span>
            <input
              type="text"
              value={form.payment_promptpay}
              onChange={e => updateField('payment_promptpay', e.target.value)}
              placeholder="เช่น 089-999-9999"
              className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-slate-800 text-sm outline-none focus:ring-2 focus:ring-blue-400"
            />
          </label>
        </div>
      </section>
    </form>
  )
}

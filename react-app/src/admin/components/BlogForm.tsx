import { useState, useEffect } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import adminApi from '../adminApi'

interface Category { id: number; name: string }

interface Props {
  id?: number
  onSuccess?: () => void
  onCancel?: () => void
}

export default function BlogForm({ id, onSuccess, onCancel }: Props) {
  const qc = useQueryClient()
  const isEdit = !!id
  const [form, setForm] = useState<{
    blog_title: string; blog_paragraph: string; blog_description: string;
    blog_cover: string; blog_catID: number;
    blog_status: string; blog_featured: string;
  }>({
    blog_title: '', blog_paragraph: '', blog_description: '',
    blog_cover: '', blog_catID: 0,
    blog_status: '1', blog_featured: '0',
  })
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')

  const { data: cats } = useQuery<Category[]>({ 
    queryKey: ['admin-blog-cats'], 
    queryFn: () => adminApi.get('/api/blog_categories.php').then(r => r.data) 
  })

  const { data: existing, isLoading: isFetching } = useQuery({
    queryKey: ['admin-blog', id],
    queryFn: () => adminApi.get(`/api/admin/blog.php?id=${id}`).then(r => r.data),
    enabled: isEdit,
  })

  useEffect(() => {
    if (existing) setForm({
      blog_title: existing.blog_title ?? '',
      blog_paragraph: existing.blog_paragraph ?? '',
      blog_description: existing.blog_description ?? '',
      blog_cover: existing.blog_cover ?? '',
      blog_catID: existing.blog_catID ?? 0,
      blog_status: existing.blog_status ?? '1',
      blog_featured: existing.blog_featured ?? '0',
    })
  }, [existing])

  const saveMut = useMutation({
    mutationFn: () => isEdit
      ? adminApi.put(`/api/admin/blog.php?id=${id}`, form)
      : adminApi.post('/api/admin/blogs.php', form),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-blogs'] })
      onSuccess?.()
    },
    onError: () => setError('บันทึกไม่สำเร็จ กรุณาลองใหม่'),
  })

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]; if (!file) return
    setUploading(true)
    const fd = new FormData(); fd.append('file', file); fd.append('type', 'blog')
    try {
      const res = await adminApi.post('/api/admin/upload.php', fd, { headers: { 'Content-Type': 'multipart/form-data' } })
      setForm(f => ({ ...f, blog_cover: res.data.filename }))
    } catch { setError('อัพโหลดรูปไม่สำเร็จ') }
    finally { setUploading(false) }
  }

  const field = (k: keyof typeof form) => ({
    value: form[k] as string,
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
      setForm(f => ({ ...f, [k]: e.target.value })),
  })

  if (isEdit && isFetching) return <div className="py-10 text-center"><i className="fa fa-circle-o-notch fa-spin text-2xl text-purple-400"></i></div>

  return (
    <div className="space-y-5">
      {error && <div className="bg-red-100  border border-red-300  text-red-700  px-4 py-2.5 rounded-lg text-sm">{error}</div>}

      <div className="space-y-5">
        <div className="grid grid-cols-2 gap-4">
          <div className="col-span-1">
            <label className="block text-sm font-medium text-slate-700  mb-1.5">ชื่อบทความ *</label>
            <input type="text" {...field('blog_title')} required placeholder="ชื่อบทความ..."
              className="w-full px-3 py-2 rounded-lg border border-slate-200  bg-white  text-slate-800  text-sm outline-none focus:ring-2 focus:ring-purple-400" />
          </div>
          <div className="col-span-1">
            <label className="block text-sm font-medium text-slate-400  mb-1.5 italic">Slug (URL - อัตโนมัติ)</label>
            <input type="text" value={existing?.blog_slug || 'ระบบจะสร้างให้อัตโนมัติ'} readOnly
              className="w-full px-3 py-2 rounded-lg border border-slate-100  bg-slate-50  text-slate-400  text-sm outline-none" />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700  mb-1.5">หมวดหมู่บทความ</label>
          <select {...field('blog_catID')} className="w-full px-3 py-2 rounded-lg border border-slate-200  bg-white  text-slate-800  text-sm outline-none focus:ring-2 focus:ring-purple-400">
            <option value={0}>เลือกหมวดหมู่</option>
            {cats?.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700  mb-1.5">เกริ่นนำ (Excerpt)</label>
          <textarea {...field('blog_paragraph')} rows={2} placeholder="สรุปเนื้อหาคร่าวๆ..."
            className="w-full px-3 py-2 rounded-lg border border-slate-200  bg-white  text-slate-800  text-sm outline-none focus:ring-2 focus:ring-purple-400 resize-y" />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700  mb-1.5">เนื้อหาบทความ (HTML)</label>
          <textarea {...field('blog_description')} rows={8} placeholder="เนื้อหาแบบละเอียด (รองรับ HTML)..."
            className="w-full px-3 py-2 rounded-lg border border-slate-200  bg-white  text-slate-800  text-sm font-mono outline-none focus:ring-2 focus:ring-purple-400 resize-y" />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700  mb-1.5">รูปหน้าปกบทความ</label>
          <div className="flex items-start gap-4">
            {form.blog_cover && (
              <img src={`/blogImage/${form.blog_cover}`} alt="preview" className="w-32 h-24 object-cover rounded-xl shadow-sm" />
            )}
            <div className="flex-1">
              <label className="flex flex-col items-center justify-center h-24 rounded-xl border-2 border-dashed border-slate-200  hover:border-purple-400  transition-colors cursor-pointer text-slate-400">
                <i className="fa fa-cloud-upload text-xl mb-1"></i>
                <span className="text-xs">คลิกเพื่อเปลี่ยนรูป</span>
                <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" disabled={uploading} />
              </label>
              {uploading && <p className="mt-1 text-[10px] text-slate-400 animate-pulse text-center">กำลังอัพโหลด...</p>}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-4 pt-2">
          <div className="flex-1 min-w-[120px]">
            <label className="block text-[11px] font-medium text-slate-500  mb-1 ml-1">สถานะ</label>
            <select {...field('blog_status')} className="w-full px-3 py-2 rounded-lg border border-slate-200  bg-white  text-slate-800  text-sm outline-none focus:ring-2 focus:ring-purple-400">
              <option value="1">Active</option>
              <option value="0">Inactive</option>
            </select>
          </div>
          <div className="flex-1 min-w-[120px]">
            <label className="block text-[11px] font-medium text-slate-500  mb-1 ml-1">Featured</label>
            <select {...field('blog_featured')} className="w-full px-3 py-2 rounded-lg border border-slate-200  bg-white  text-slate-800  text-sm outline-none focus:ring-2 focus:ring-purple-400">
              <option value="0">ปกติ</option>
              <option value="1">Featured ★</option>
            </select>
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-4 border-t ">
          <button type="button" onClick={onCancel}
            className="px-4 py-2 rounded-xl border border-slate-200  text-slate-700  text-sm font-medium hover:bg-slate-50  transition-colors">
            ยกเลิก
          </button>
          <button onClick={() => saveMut.mutate()} disabled={saveMut.isPending}
            className="px-6 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-sm font-bold shadow-lg shadow-purple-500/30 transition-all active:scale-95 disabled:opacity-60">
            {saveMut.isPending ? <><i className="fa fa-circle-o-notch fa-spin mr-1"></i>กำลังบันทึก...</> : 'บันทึกบทความ'}
          </button>
        </div>
      </div>
    </div>
  )
}

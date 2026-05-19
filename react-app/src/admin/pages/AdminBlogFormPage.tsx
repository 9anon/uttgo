import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useQuery, useMutation } from '@tanstack/react-query'
import adminApi from '../adminApi'

interface BlogCategory { id: number; name: string }

export default function AdminBlogFormPage() {
  const { id } = useParams()
  const isEdit = !!id
  const navigate = useNavigate()

  const [form, setForm] = useState({
    blog_title: '', blog_paragraph: '', blog_description: '',
    blog_cover: '', blog_catID: 0, blog_featured: '0', blog_status: '1',
  })
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')

  const { data: blogCats } = useQuery<BlogCategory[]>({
    queryKey: ['admin-blog-cats'],
    queryFn: () => adminApi.get('/api/blog_categories.php').then(r => r.data),
  })

  const { data: existing } = useQuery({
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
      blog_featured: existing.blog_featured ?? '0',
      blog_status: existing.blog_status ?? '1',
    })
  }, [existing])

  const saveMut = useMutation({
    mutationFn: () => isEdit
      ? adminApi.put(`/api/admin/blog.php?id=${id}`, form)
      : adminApi.post('/api/admin/blogs.php', form),
    onSuccess: () => navigate('/admin/blogs'),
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

  return (
    <div className="max-w-2xl space-y-6">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate('/admin/blogs')} className="p-2 rounded-lg hover:bg-slate-200  transition-colors">
          <i className="fa fa-arrow-left text-slate-500"></i>
        </button>
        <h1 className="text-2xl font-bold text-slate-800 ">
          {isEdit ? 'แก้ไขบทความ' : 'เพิ่มบทความใหม่'}
        </h1>
      </div>

      {error && <div className="bg-red-100  border border-red-300  text-red-700  px-4 py-2.5 rounded-lg text-sm">{error}</div>}

      <div className="bg-white  rounded-2xl shadow-sm border border-slate-200  p-6 space-y-5">
        <div>
          <label className="block text-sm font-medium text-slate-700  mb-1.5">ชื่อบทความ *</label>
          <input type="text" {...field('blog_title')} required placeholder="ชื่อบทความ..."
            className="w-full px-3 py-2 rounded-lg border border-slate-200  bg-white  text-slate-800  text-sm outline-none focus:ring-2 focus:ring-purple-400" />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700  mb-1.5">หมวดหมู่บทความ</label>
          <select {...field('blog_catID')} className="w-full px-3 py-2 rounded-lg border border-slate-200  bg-white  text-slate-800  text-sm outline-none focus:ring-2 focus:ring-purple-400">
            <option value={0}>เลือกหมวดหมู่</option>
            {blogCats?.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700  mb-1.5">เนื้อหาย่อ (paragraph)</label>
          <textarea {...field('blog_paragraph')} rows={3} placeholder="สรุปเนื้อหาย่อๆ..."
            className="w-full px-3 py-2 rounded-lg border border-slate-200  bg-white  text-slate-800  text-sm outline-none focus:ring-2 focus:ring-purple-400 resize-y" />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700  mb-1.5">เนื้อหาฉบับเต็ม</label>
          <textarea {...field('blog_description')} rows={10} placeholder="เนื้อหาบทความ (รองรับ HTML)..."
            className="w-full px-3 py-2 rounded-lg border border-slate-200  bg-white  text-slate-800  text-sm outline-none focus:ring-2 focus:ring-purple-400 resize-y font-mono" />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700  mb-1.5">รูปภาพปก</label>
          {form.blog_cover && (
            <img src={`/blogImage/${form.blog_cover}`} alt="preview" className="w-40 h-28 object-cover rounded-lg mb-2 border" />
          )}
          <input type="file" accept="image/*" onChange={handleImageUpload} disabled={uploading}
            className="text-sm text-slate-600  file:mr-3 file:px-3 file:py-1.5 file:rounded-lg file:border-0 file:text-sm file:bg-purple-50 file:text-purple-700 hover:file:bg-purple-100" />
          {uploading && <span className="text-xs text-slate-400 ml-2"><i className="fa fa-circle-o-notch fa-spin mr-1"></i>กำลังอัพโหลด...</span>}
        </div>

        <div className="flex gap-6">
          <div>
            <label className="block text-sm font-medium text-slate-700  mb-1.5">สถานะ</label>
            <select {...field('blog_status')} className="px-3 py-2 rounded-lg border border-slate-200  bg-white  text-slate-800  text-sm outline-none focus:ring-2 focus:ring-purple-400">
              <option value="1">Active</option>
              <option value="0">Inactive</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700  mb-1.5">Featured</label>
            <select {...field('blog_featured')} className="px-3 py-2 rounded-lg border border-slate-200  bg-white  text-slate-800  text-sm outline-none focus:ring-2 focus:ring-purple-400">
              <option value="0">ปกติ</option>
              <option value="1">Featured ★</option>
            </select>
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <button type="button" onClick={() => navigate('/admin/blogs')}
            className="px-4 py-2 rounded-lg border border-slate-200  text-slate-700  text-sm hover:bg-slate-50  transition-colors">
            ยกเลิก
          </button>
          <button onClick={() => saveMut.mutate()} disabled={saveMut.isPending}
            className="px-5 py-2 rounded-lg bg-purple-600 hover:bg-purple-500 text-white text-sm font-medium transition-colors disabled:opacity-60">
            {saveMut.isPending ? <><i className="fa fa-circle-o-notch fa-spin mr-1"></i>กำลังบันทึก...</> : 'บันทึก'}
          </button>
        </div>
      </div>
    </div>
  )
}

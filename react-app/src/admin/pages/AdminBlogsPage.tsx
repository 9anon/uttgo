import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import adminApi from '../adminApi'
import { blogImageUrl } from '@/utils/imageUrl'
import Modal from '../components/Modal'
import BlogForm from '../components/BlogForm'

interface Item { id: number; title: string; cover: string; status: string; featured: boolean; view: number; date: string; cat_name: string; blog_slug?: string }

export default function AdminBlogsPage() {
  const qc = useQueryClient()
  const [page, setPage] = useState(1)
  const [q, setQ] = useState('')
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  
  // Modal state
  const [editingId, setEditingId] = useState<number | null>(null)
  const [deletingId, setDeletingId] = useState<number | null>(null)
  const [isAddOpen, setIsAddOpen] = useState(false)

  const { data, isLoading } = useQuery({
    queryKey: ['admin-blogs', page, search, status],
    queryFn: () => adminApi.get('/api/admin/blogs.php', { params: { page, limit: 20, q: search || undefined, status: status || undefined } }).then(r => r.data),
  })

  const deleteMut = useMutation({
    mutationFn: (id: number) => adminApi.delete(`/api/admin/blog.php?id=${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-blogs'] }),
  })

  function handleSearch(e: React.FormEvent) { e.preventDefault(); setSearch(q); setPage(1) }

  return (
    <div className="space-y-5 max-w-6xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-slate-800 ">
          <i className="fa-solid fa-newspaper mr-2 text-purple-500"></i>บทความ / Blogs
        </h1>
        <button onClick={() => setIsAddOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white text-sm font-medium rounded-lg transition-colors shadow-lg shadow-purple-500/20">
          <i className="fa fa-plus"></i>เพิ่มบทความ
        </button>
      </div>

      <div className="flex flex-wrap gap-3">
        <form onSubmit={handleSearch} className="flex gap-2">
          <input value={q} onChange={e => setQ(e.target.value)} placeholder="ค้นหาชื่อบทความ..."
            className="text-sm px-3 py-2 rounded-lg border border-slate-200  bg-white  text-slate-700  outline-none focus:ring-2 focus:ring-purple-400 w-56" />
          <button type="submit" className="px-3 py-2 bg-slate-700 text-white rounded-lg text-sm hover:bg-slate-600 transition-colors">
            <i className="fa fa-search"></i>
          </button>
        </form>
        <select value={status} onChange={e => { setStatus(e.target.value); setPage(1) }}
          className="text-sm px-3 py-2 rounded-lg border border-slate-200  bg-white  text-slate-700  outline-none focus:ring-2 focus:ring-purple-400">
          <option value="">ทุกสถานะ</option>
          <option value="1">Active</option>
          <option value="0">Inactive</option>
        </select>
      </div>

      <div className="bg-white  rounded-2xl shadow-sm border border-slate-200  overflow-hidden">
        {isLoading ? (
          <div className="flex items-center justify-center h-40"><i className="fa fa-circle-o-notch fa-spin text-2xl text-purple-400"></i></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200  bg-slate-50 ">
                  <th className="px-4 py-3 text-left font-semibold text-slate-600  w-12">#</th>
                  <th className="px-4 py-3 text-left font-semibold text-slate-600 ">รูป</th>
                  <th className="px-4 py-3 text-left font-semibold text-slate-600 ">ชื่อบทความ</th>
                  <th className="px-4 py-3 text-left font-semibold text-slate-600 ">หมวดหมู่</th>
                  <th className="px-4 py-3 text-center font-semibold text-slate-600 ">สถานะ</th>
                  <th className="px-4 py-3 text-right font-semibold text-slate-600 ">วิว</th>
                  <th className="px-4 py-3 text-center font-semibold text-slate-600 ">จัดการ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 ">
                {data?.items?.length === 0 ? (
                  <tr><td colSpan={6} className="px-4 py-10 text-center text-slate-400">ไม่พบข้อมูลบทความ</td></tr>
                ) : (
                  data?.items?.map((item: Item) => (
                    <tr key={item.id} className="hover:bg-slate-50  transition-colors">
                      <td className="px-4 py-3 text-slate-400 text-xs">{item.id}</td>
                      <td className="px-4 py-3">
                        {item.cover
                          ? <img src={blogImageUrl(item.cover)} alt={item.title} className="w-14 h-10 object-cover rounded-lg shadow-sm" />
                          : <div className="w-14 h-10 bg-slate-100  rounded-lg flex items-center justify-center text-slate-300"><i className="fa fa-image"></i></div>
                        }
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-semibold text-slate-800  line-clamp-1">{item.title}</p>
                        <div className="flex items-center gap-2 mt-1">
                          {item.featured && <span className="text-[10px] px-1.5 py-0.5 bg-amber-100 text-amber-700   rounded font-bold uppercase tracking-tighter">★ Featured</span>}
                          <span className="text-[10px] text-slate-400 italic">Slug: {item.blog_slug || `post-${item.id}`}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-500 ">{item.cat_name}</td>
                      <td className="px-4 py-3 text-center">
                        <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${item.status === '1' ? 'bg-green-100 text-green-700  ' : 'bg-slate-100 text-slate-500  '}`}>
                          {item.status === '1' ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right text-xs text-slate-400">
                        <i className="fa fa-eye mr-1 opacity-50"></i>{item.view.toLocaleString()}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-center gap-1">
                          <a href={`/blog/${item.id}`} target="_blank" rel="noreferrer"
                            className="p-2 rounded-lg text-emerald-600 hover:bg-emerald-50  transition-colors" title="ดูหน้าเว็บ">
                            <i className="fa fa-external-link"></i>
                          </a>
                          <button onClick={() => setEditingId(item.id)}
                            className="p-2 rounded-lg text-blue-600 hover:bg-blue-50  transition-colors" title="แก้ไข">
                            <i className="fa fa-pencil"></i>
                          </button>
                          <button onClick={() => setDeletingId(item.id)}
                            className="p-2 rounded-lg text-red-500 hover:bg-red-50  transition-colors" title="ลบ">
                            <i className="fa fa-trash"></i>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
        <div className="flex items-center justify-between px-4 py-3 border-t border-slate-200  bg-slate-50/50 ">
          <p className="text-xs text-slate-400">ทั้งหมด {data?.total?.toLocaleString()} รายการ</p>
          <div className="flex gap-2">
            <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
              className="px-3 py-1.5 text-xs rounded-lg border border-slate-200  disabled:opacity-40 hover:bg-white  transition-colors">← ก่อน</button>
            <span className="px-3 py-1.5 text-xs text-slate-500 font-medium">หน้า {page}</span>
            <button onClick={() => setPage(p => p + 1)} disabled={!data?.has_more}
              className="px-3 py-1.5 text-xs rounded-lg border border-slate-200  disabled:opacity-40 hover:bg-white  transition-colors">ถัดไป →</button>
          </div>
        </div>
      </div>

      {/* Add Modal */}
      <Modal isOpen={isAddOpen} onClose={() => setIsAddOpen(false)} title="เพิ่มบทความใหม่">
        <BlogForm 
          onSuccess={() => setIsAddOpen(false)} 
          onCancel={() => setIsAddOpen(false)} 
        />
      </Modal>

      {/* Edit Modal */}
      <Modal isOpen={!!editingId} onClose={() => setEditingId(null)} title="แก้ไขบทความ">
        {editingId && (
          <BlogForm 
            id={editingId} 
            onSuccess={() => setEditingId(null)} 
            onCancel={() => setEditingId(null)} 
          />
        )}
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal 
        isOpen={deletingId !== null} 
        onClose={() => setDeletingId(null)} 
        title="ลบบทความ"
        maxWidth="max-w-sm"
      >
        {deletingId !== null && (
          <div className="p-2 space-y-4">
            <div className="space-y-1">
              <h3 className="font-bold text-slate-800 text-sm">ต้องการลบบทความนี้ใช่หรือไม่?</h3>
              <p className="text-slate-400 text-xs font-semibold leading-relaxed">
                เนื้อหาบทความ รูปภาพหน้าปก และข้อมูลความคิดเห็นทั้งหมดจะถูกลบออกอย่างถาวร
              </p>
            </div>
            <div className="flex gap-2 justify-end pt-3 border-t border-slate-100">
              <button
                onClick={() => setDeletingId(null)}
                className="px-4 py-2 bg-slate-50 hover:bg-slate-100 text-slate-600 text-xs font-bold rounded-lg transition-all"
              >
                ยกเลิก
              </button>
              <button
                onClick={() => {
                  deleteMut.mutate(deletingId, {
                    onSuccess: () => setDeletingId(null)
                  })
                }}
                className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white text-xs font-bold rounded-lg transition-all flex items-center gap-1.5"
                disabled={deleteMut.isPending}
              >
                {deleteMut.isPending ? 'กำลังลบ...' : 'ยืนยันการลบ'}
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}

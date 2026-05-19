import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import adminApi from '../adminApi'
import { postImageUrl } from '@/utils/imageUrl'
import Modal from '../components/Modal'
import ListingForm from '../components/ListingForm'

interface Item {
  id: number; title: string; image: string; status: string
  featured: boolean; official: boolean; view: number; cat_name: string; amphoe: string
}

export default function AdminListingsPage() {
  const qc = useQueryClient()
  const [page, setPage] = useState(1)
  const [q, setQ] = useState('')
  const [status, setStatus] = useState('')
  const [search, setSearch] = useState('')
  const [editingId, setEditingId] = useState<number | null>(null)
  const [deletingId, setDeletingId] = useState<number | null>(null)

  const { data, isLoading } = useQuery({
    queryKey: ['admin-listings', page, search, status],
    queryFn: () => adminApi.get('/api/admin/listings.php', { params: { page, limit: 20, q: search || undefined, status: status || undefined } }).then(r => r.data),
  })

  const deleteMut = useMutation({
    mutationFn: (id: number) => adminApi.delete(`/api/admin/listing.php?id=${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-listings'] }),
  })

  const toggleStatus = useMutation({
    mutationFn: async ({ id, status }: { id: number; status: string }) => {
      const res = await adminApi.get(`/api/admin/listing.php?id=${id}`)
      await adminApi.put(`/api/admin/listing.php?id=${id}`, { ...res.data, post_status: status })
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-listings'] }),
  })

  function handleSearch(e: React.FormEvent) { e.preventDefault(); setSearch(q); setPage(1) }

  return (
    <div className="space-y-5 max-w-6xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-slate-800 ">
          <i className="fa fa-list mr-2 text-blue-500"></i>สถานที่ / Listings
        </h1>
        <button onClick={() => setEditingId(0)}
          className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium rounded-lg transition-colors shadow-lg shadow-blue-500/20">
          <i className="fa fa-plus"></i>เพิ่มสถานที่
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <form onSubmit={handleSearch} className="flex gap-2">
          <input value={q} onChange={e => setQ(e.target.value)} placeholder="ค้นหาชื่อสถานที่..."
            className="text-sm px-3 py-2 rounded-lg border border-slate-200  bg-white  text-slate-700  outline-none focus:ring-2 focus:ring-blue-400 w-56" />
          <button type="submit" className="px-3 py-2 bg-slate-700 text-white rounded-lg text-sm hover:bg-slate-600">
            <i className="fa fa-search"></i>
          </button>
        </form>
        <select value={status} onChange={e => { setStatus(e.target.value); setPage(1) }}
          className="text-sm px-3 py-2 rounded-lg border border-slate-200  bg-white  text-slate-700  outline-none">
          <option value="">ทุกสถานะ</option>
          <option value="1">Active</option>
          <option value="0">Inactive</option>
        </select>
      </div>

      {/* Table */}
      <div className="bg-white  rounded-2xl shadow-sm border border-slate-200  overflow-hidden">
        {isLoading ? (
          <div className="flex items-center justify-center h-40">
            <i className="fa fa-circle-o-notch fa-spin text-2xl text-blue-400"></i>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200  bg-slate-50 ">
                  <th className="px-4 py-3 text-left font-semibold text-slate-600  w-12">#</th>
                  <th className="px-4 py-3 text-left font-semibold text-slate-600 ">รูป</th>
                  <th className="px-4 py-3 text-left font-semibold text-slate-600 ">ชื่อ</th>
                  <th className="px-4 py-3 text-left font-semibold text-slate-600 ">Slug</th>
                  <th className="px-4 py-3 text-left font-semibold text-slate-600 ">หมวด/อำเภอ</th>
                  <th className="px-4 py-3 text-center font-semibold text-slate-600 ">สถานะ</th>
                  <th className="px-4 py-3 text-center font-semibold text-slate-600 ">วิว</th>
                  <th className="px-4 py-3 text-center font-semibold text-slate-600 ">จัดการ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 ">
                {data?.items?.map((item: Item) => (
                  <tr key={item.id} className="hover:bg-slate-50  transition-colors">
                    <td className="px-4 py-3 text-slate-400 text-xs">{item.id}</td>
                    <td className="px-4 py-3">
                      {item.image
                        ? <img src={postImageUrl(item.image)} alt={item.title} className="w-14 h-10 object-cover rounded-lg" />
                        : <div className="w-14 h-10 bg-slate-200  rounded-lg flex items-center justify-center"><i className="fa fa-image text-slate-400"></i></div>
                      }
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-slate-800  line-clamp-1">{item.title}</p>
                      <div className="flex gap-1 mt-0.5">
                        {item.featured && <span className="text-xs px-1.5 py-0.5 bg-amber-100  text-amber-700  rounded">★ Featured</span>}
                        {item.official && <span className="text-xs px-1.5 py-0.5 bg-green-100  text-green-700  rounded">✓ Official</span>}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-400 font-mono">
                      {(item as any).slug}
                    </td>
                    <td className="px-4 py-3 text-slate-500  text-xs">
                      <p>{item.cat_name}</p>
                      <p>{item.amphoe}</p>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <button onClick={() => toggleStatus.mutate({ id: item.id, status: item.status === '1' ? '0' : '1' })}
                        className={`px-2.5 py-1 rounded-full text-xs font-medium transition-colors ${item.status === '1' ? 'bg-green-100 text-green-700   hover:bg-green-200' : 'bg-slate-100 text-slate-500   hover:bg-slate-200'}`}>
                        {item.status === '1' ? 'Active' : 'Inactive'}
                      </button>
                    </td>
                    <td className="px-4 py-3 text-center text-slate-400 text-xs">
                      <i className="fa fa-eye mr-1"></i>{item.view.toLocaleString()}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-center gap-2">
                        <a href={`/listing/${(item as any).slug}`} target="_blank" rel="noreferrer"
                          className="p-1.5 rounded-lg text-emerald-600 hover:bg-emerald-50  transition-colors" title="ดูหน้าเว็บ">
                          <i className="fa fa-external-link"></i>
                        </a>
                        <button onClick={() => setEditingId(item.id)}
                          className="p-1.5 rounded-lg text-blue-600 hover:bg-blue-50  transition-colors" title="แก้ไข">
                          <i className="fa fa-pencil"></i>
                        </button>
                        <button onClick={() => setDeletingId(item.id)}
                          className="p-1.5 rounded-lg text-red-500 hover:bg-red-50  transition-colors" title="ลบ">
                          <i className="fa fa-trash"></i>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {data && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-slate-200 ">
            <p className="text-xs text-slate-400">ทั้งหมด {data.total?.toLocaleString()} รายการ</p>
            <div className="flex gap-2">
              <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
                className="px-3 py-1.5 text-xs rounded-lg border border-slate-200  disabled:opacity-40 hover:bg-slate-50 ">
                ← ก่อน
              </button>
              <span className="px-3 py-1.5 text-xs text-slate-500">หน้า {page}</span>
              <button onClick={() => setPage(p => p + 1)} disabled={!data.has_more}
                className="px-3 py-1.5 text-xs rounded-lg border border-slate-200  disabled:opacity-40 hover:bg-slate-50 ">
                ถัดไป →
              </button>
            </div>
          </div>
        )}
      </div>

      <Modal 
        isOpen={editingId !== null} 
        onClose={() => setEditingId(null)} 
        title={editingId === 0 ? "เพิ่มสถานที่ใหม่" : "แก้ไขสถานที่"}
      >
        {editingId !== null && (
          <ListingForm 
            id={editingId === 0 ? undefined : editingId} 
            onSuccess={() => setEditingId(null)} 
            onCancel={() => setEditingId(null)} 
          />
        )}
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal 
        isOpen={deletingId !== null} 
        onClose={() => setDeletingId(null)} 
        title="ลบสถานที่ท่องเที่ยว"
        maxWidth="max-w-sm"
      >
        {deletingId !== null && (
          <div className="p-2 space-y-4">
            <div className="space-y-1">
              <h3 className="font-bold text-slate-800 text-sm">ต้องการลบสถานที่นี้ใช่หรือไม่?</h3>
              <p className="text-slate-400 text-xs font-semibold leading-relaxed">
                ข้อมูลรูปภาพ พิกัดแผนที่ และสถิติคลังข้อมูลนี้จะถูกนำออกจากระบบอย่างถาวร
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

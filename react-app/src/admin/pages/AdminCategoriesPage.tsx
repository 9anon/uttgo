import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import adminApi from '../adminApi'

interface Cat { id: number; name: string; status: string }

export default function AdminCategoriesPage() {
  const qc = useQueryClient()
  const [newName, setNewName] = useState('')
  const [editing, setEditing] = useState<{ id: number; name: string } | null>(null)

  const { data: cats = [], isLoading } = useQuery<Cat[]>({
    queryKey: ['admin-cats-list'],
    queryFn: () => adminApi.get('/api/admin/categories.php').then(r => r.data),
  })

  const addMut = useMutation({
    mutationFn: () => adminApi.post('/api/admin/categories.php', { category_name: newName }),
    onSuccess: () => { setNewName(''); qc.invalidateQueries({ queryKey: ['admin-cats-list'] }); qc.invalidateQueries({ queryKey: ['admin-cats'] }) },
  })

  const editMut = useMutation({
    mutationFn: (cat: Cat) => adminApi.put(`/api/admin/categories.php?id=${cat.id}`, { category_name: cat.name, category_status: cat.status }),
    onSuccess: () => { setEditing(null); qc.invalidateQueries({ queryKey: ['admin-cats-list'] }); qc.invalidateQueries({ queryKey: ['admin-cats'] }) },
  })

  const toggleMut = useMutation({
    mutationFn: (cat: Cat) => adminApi.put(`/api/admin/categories.php?id=${cat.id}`, { category_name: cat.name, category_status: cat.status === '1' ? '0' : '1' }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-cats-list'] }),
  })

  const deleteMut = useMutation({
    mutationFn: (id: number) => adminApi.delete(`/api/admin/categories.php?id=${id}`),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-cats-list'] }); qc.invalidateQueries({ queryKey: ['admin-cats'] }) },
  })

  return (
    <div className="max-w-xl space-y-6">
      <h1 className="text-2xl font-bold text-slate-800 ">
        <i className="fa fa-th mr-2 text-green-500"></i>หมวดหมู่
      </h1>

      <form onSubmit={e => { e.preventDefault(); if (newName.trim()) addMut.mutate() }}
        className="flex gap-2">
        <input value={newName} onChange={e => setNewName(e.target.value)} placeholder="ชื่อหมวดหมู่ใหม่..."
          className="flex-1 px-3 py-2 rounded-lg border border-slate-200  bg-white  text-slate-800  text-sm outline-none focus:ring-2 focus:ring-green-400" />
        <button type="submit" disabled={addMut.isPending || !newName.trim()}
          className="px-4 py-2 bg-green-600 hover:bg-green-500 text-white text-sm font-medium rounded-lg transition-colors disabled:opacity-60">
          <i className="fa fa-plus mr-1"></i>เพิ่ม
        </button>
      </form>

      <div className="bg-white  rounded-2xl shadow-sm border border-slate-200  overflow-hidden">
        {isLoading ? (
          <div className="flex items-center justify-center h-32"><i className="fa fa-circle-o-notch fa-spin text-xl text-green-400"></i></div>
        ) : cats.length === 0 ? (
          <p className="text-center text-slate-400 py-8 text-sm">ยังไม่มีหมวดหมู่</p>
        ) : (
          <ul className="divide-y divide-slate-100 ">
            {cats.map(cat => (
              <li key={cat.id} className="flex items-center gap-3 px-4 py-3">
                {editing?.id === cat.id ? (
                  <>
                    <input value={editing.name} onChange={e => setEditing(v => v ? { ...v, name: e.target.value } : v)}
                      className="flex-1 px-2 py-1 rounded border border-slate-200  bg-white  text-sm outline-none focus:ring-2 focus:ring-green-400" />
                    <button onClick={() => editMut.mutate({ ...cat, name: editing.name })} disabled={editMut.isPending}
                      className="px-3 py-1 bg-green-600 hover:bg-green-500 text-white text-xs rounded-lg">บันทึก</button>
                    <button onClick={() => setEditing(null)} className="px-3 py-1 border text-xs rounded-lg hover:bg-slate-50 ">ยกเลิก</button>
                  </>
                ) : (
                  <>
                    <span className="text-xs text-slate-400 w-6">{cat.id}</span>
                    <span className="flex-1 text-sm text-slate-800 ">{cat.name}</span>
                    <button onClick={() => toggleMut.mutate(cat)}
                      className={`px-2 py-0.5 rounded-full text-xs ${cat.status === '1' ? 'bg-green-100 text-green-700  ' : 'bg-slate-100 text-slate-500  '}`}>
                      {cat.status === '1' ? 'Active' : 'Inactive'}
                    </button>
                    <button onClick={() => setEditing({ id: cat.id, name: cat.name })}
                      className="p-1.5 rounded-lg text-blue-500 hover:bg-blue-50  transition-colors"><i className="fa fa-pencil text-xs"></i></button>
                    <button onClick={() => { if (confirm('ลบหมวดหมู่นี้?')) deleteMut.mutate(cat.id) }}
                      className="p-1.5 rounded-lg text-red-500 hover:bg-red-50  transition-colors"><i className="fa fa-trash text-xs"></i></button>
                  </>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}

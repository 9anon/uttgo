import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import adminApi from '../adminApi'

interface Amphoe { id: number; name: string; status: string }

export default function AdminAmphoesPage() {
  const qc = useQueryClient()
  const [newName, setNewName] = useState('')
  const [editing, setEditing] = useState<{ id: number; name: string } | null>(null)

  const { data: amphoes = [], isLoading } = useQuery<Amphoe[]>({
    queryKey: ['admin-amphoes-list'],
    queryFn: () => adminApi.get('/api/admin/amphoes.php').then(r => r.data),
  })

  const addMut = useMutation({
    mutationFn: () => adminApi.post('/api/admin/amphoes.php', { amphoe_name: newName }),
    onSuccess: () => { setNewName(''); qc.invalidateQueries({ queryKey: ['admin-amphoes-list'] }); qc.invalidateQueries({ queryKey: ['admin-amphoes'] }) },
  })

  const editMut = useMutation({
    mutationFn: (a: Amphoe) => adminApi.put(`/api/admin/amphoes.php?id=${a.id}`, { amphoe_name: a.name, amphoe_status: a.status }),
    onSuccess: () => { setEditing(null); qc.invalidateQueries({ queryKey: ['admin-amphoes-list'] }); qc.invalidateQueries({ queryKey: ['admin-amphoes'] }) },
  })

  const toggleMut = useMutation({
    mutationFn: (a: Amphoe) => adminApi.put(`/api/admin/amphoes.php?id=${a.id}`, { amphoe_name: a.name, amphoe_status: a.status === '1' ? '0' : '1' }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-amphoes-list'] }),
  })

  const deleteMut = useMutation({
    mutationFn: (id: number) => adminApi.delete(`/api/admin/amphoes.php?id=${id}`),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-amphoes-list'] }); qc.invalidateQueries({ queryKey: ['admin-amphoes'] }) },
  })

  return (
    <div className="max-w-xl space-y-6">
      <h1 className="text-2xl font-bold text-slate-800 ">
        <i className="fa fa-map-marker mr-2 text-blue-500"></i>อำเภอ
      </h1>

      <form onSubmit={e => { e.preventDefault(); if (newName.trim()) addMut.mutate() }} className="flex gap-2">
        <input value={newName} onChange={e => setNewName(e.target.value)} placeholder="ชื่ออำเภอใหม่..."
          className="flex-1 px-3 py-2 rounded-lg border border-slate-200  bg-white  text-slate-800  text-sm outline-none focus:ring-2 focus:ring-blue-400" />
        <button type="submit" disabled={addMut.isPending || !newName.trim()}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium rounded-lg transition-colors disabled:opacity-60">
          <i className="fa fa-plus mr-1"></i>เพิ่ม
        </button>
      </form>

      <div className="bg-white  rounded-2xl shadow-sm border border-slate-200  overflow-hidden">
        {isLoading ? (
          <div className="flex items-center justify-center h-32"><i className="fa fa-circle-o-notch fa-spin text-xl text-blue-400"></i></div>
        ) : (
          <ul className="divide-y divide-slate-100 ">
            {amphoes.map(a => (
              <li key={a.id} className="flex items-center gap-3 px-4 py-3">
                {editing?.id === a.id ? (
                  <>
                    <input value={editing.name} onChange={e => setEditing(v => v ? { ...v, name: e.target.value } : v)}
                      className="flex-1 px-2 py-1 rounded border border-slate-200  bg-white  text-sm outline-none focus:ring-2 focus:ring-blue-400" />
                    <button onClick={() => editMut.mutate({ ...a, name: editing.name })} disabled={editMut.isPending}
                      className="px-3 py-1 bg-blue-600 hover:bg-blue-500 text-white text-xs rounded-lg">บันทึก</button>
                    <button onClick={() => setEditing(null)} className="px-3 py-1 border text-xs rounded-lg hover:bg-slate-50 ">ยกเลิก</button>
                  </>
                ) : (
                  <>
                    <span className="text-xs text-slate-400 w-6">{a.id}</span>
                    <span className="flex-1 text-sm text-slate-800 ">{a.name}</span>
                    <button onClick={() => toggleMut.mutate(a)}
                      className={`px-2 py-0.5 rounded-full text-xs ${a.status === '1' ? 'bg-green-100 text-green-700  ' : 'bg-slate-100 text-slate-500  '}`}>
                      {a.status === '1' ? 'Active' : 'Inactive'}
                    </button>
                    <button onClick={() => setEditing({ id: a.id, name: a.name })}
                      className="p-1.5 rounded-lg text-blue-500 hover:bg-blue-50  transition-colors"><i className="fa fa-pencil text-xs"></i></button>
                    <button onClick={() => { if (confirm('ลบอำเภอนี้?')) deleteMut.mutate(a.id) }}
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

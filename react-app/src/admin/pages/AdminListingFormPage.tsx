import { useNavigate, useParams } from 'react-router-dom'
import ListingForm from '../components/ListingForm'

export default function AdminListingFormPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const isEdit = !!id

  return (
    <div className="max-w-2xl space-y-6">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate('/admin/listings')} className="p-2 rounded-lg hover:bg-slate-200  transition-colors">
          <i className="fa fa-arrow-left text-slate-500"></i>
        </button>
        <h1 className="text-2xl font-bold text-slate-800 ">
          {isEdit ? 'แก้ไขสถานที่' : 'เพิ่มสถานที่ใหม่'}
        </h1>
      </div>

      <div className="bg-white  rounded-3xl shadow-sm border border-slate-200  p-6">
        <ListingForm 
          id={id ? parseInt(id) : undefined} 
          onSuccess={() => navigate('/admin/listings')}
          onCancel={() => navigate('/admin/listings')}
        />
      </div>
    </div>
  )
}

import { useEffect } from 'react'

interface Props {
  isOpen: boolean
  onClose: () => void
  title: string
  children: React.ReactNode
  maxWidth?: string
}

export default function Modal({ isOpen, onClose, title, children, maxWidth = 'max-w-2xl' }: Props) {
  useEffect(() => {
    if (isOpen) document.body.style.overflow = 'hidden'
    else document.body.style.overflow = 'unset'
    return () => { document.body.style.overflow = 'unset' }
  }, [isOpen])

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={onClose}></div>
      
      {/* Modal */}
      <div className={`relative w-full ${maxWidth} bg-white  rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] transition-all transform duration-300 scale-100 opacity-100`}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 ">
          <h3 className="text-lg font-bold text-slate-800 ">{title}</h3>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-slate-100  transition-colors">
            <i className="fa fa-times text-slate-500"></i>
          </button>
        </div>
        
        <div className="flex-1 overflow-y-auto p-6">
          {children}
        </div>
      </div>
    </div>
  )
}

export default function EmptyState({ message = 'ไม่พบข้อมูล' }: { message?: string }) {
  return (
    <div className="text-center py-16" style={{ color: 'var(--muted)' }}>
      <i className="fa fa-inbox text-5xl mb-4 block opacity-30"></i>
      <p className="text-lg">{message}</p>
    </div>
  )
}

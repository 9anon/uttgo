export default function ErrorMessage({ message = 'เกิดข้อผิดพลาด กรุณาลองใหม่อีกครั้ง' }: { message?: string }) {
  return (
    <div className="text-center py-12 text-red-500">
      <i className="fa fa-exclamation-triangle text-3xl mb-3 block"></i>
      <p>{message}</p>
    </div>
  )
}

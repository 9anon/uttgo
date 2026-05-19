export default function Spinner({ className = '', size = 'md' }: { className?: string, size?: 'sm' | 'md' | 'lg' }) {
  const sizeClasses = {
    sm: 'w-6 h-6 border-2',
    md: 'w-10 h-10 border-4',
    lg: 'w-16 h-16 border-4'
  }

  return (
    <div className={`flex justify-center items-center py-12 ${className}`}>
      <div className="relative">
        {/* Outer ring */}
        <div className={`${sizeClasses[size]} border-blue-100  rounded-full`}></div>
        {/* Inner spinning ring */}
        <div className={`${sizeClasses[size]} border-blue-700  border-t-transparent rounded-full animate-spin absolute top-0 left-0`}></div>
        {/* Glowing effect */}
        <div className={`${sizeClasses[size]} border-blue-400 opacity-20 blur-sm rounded-full absolute top-0 left-0 animate-pulse`}></div>
      </div>
    </div>
  )
}

import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import adminApi from '../adminApi'

interface Stats {
  totals: {
    all: number
    listings: number
    blogs: number
    today: number
    yesterday: number
    month: number
    year: number
  }
  counts: {
    listings_active: number
    listings_all: number
    blogs_active: number
    blogs_all: number
    members_active: number
    members_all: number
  }
  daily: { label: string; date: string; count: number }[]
  monthly: { label: string; ym: string; count: number }[]
  yearly: { label: string; count: number }[]
  top_listings: { id: number; title: string; count: number }[]
  top_blogs: { id: number; title: string; count: number }[]
}

const StatCard = ({ icon, label, value, sub, color, to }: { icon: string; label: string; value: number; sub?: string; color: string; to: string }) => (
  <Link to={to} className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 flex flex-col justify-between hover:shadow-md transition-all hover:-translate-y-0.5 duration-300">
    <div className="flex items-center justify-between mb-3">
      <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">{label}</span>
      <span className={`w-10 h-10 rounded-xl flex items-center justify-center text-white ${color} shadow-sm`}>
        <i className={`fa ${icon}`}></i>
      </span>
    </div>
    <div>
      <p className="text-3xl font-black text-slate-800 tracking-tight">{value.toLocaleString()}</p>
      {sub && <p className="text-[11px] text-slate-400 font-semibold mt-1">{sub}</p>}
    </div>
  </Link>
)

export default function AdminDashboardPage() {
  const [timeframe, setTimeframe] = useState<'daily' | 'monthly' | 'yearly'>('daily')
  const [hoveredPoint, setHoveredPoint] = useState<{ x: number; y: number; label: string; count: number } | null>(null)

  const { data, isLoading } = useQuery<Stats>({
    queryKey: ['admin-stats-v2'],
    queryFn: () => adminApi.get('/api/admin/view_stats.php').then(r => r.data),
  })

  if (isLoading) return (
    <div className="flex flex-col items-center justify-center h-96 gap-3">
      <i className="fa fa-circle-o-notch fa-spin text-3xl text-blue-500"></i>
      <span className="text-slate-400 text-xs font-bold animate-pulse">กำลังโหลดสถิติแดชบอร์ด...</span>
    </div>
  )

  // Determine active chart dataset
  const chartData = data
    ? timeframe === 'daily'
      ? data.daily
      : timeframe === 'monthly'
      ? data.monthly
      : data.yearly
    : []

  // SVG Chart Computations
  const chartHeight = 200
  const chartWidth = 600
  const paddingX = 40
  const paddingY = 30

  const maxCount = Math.max(...(chartData?.map(d => d.count) || []), 1)

  const points = chartData?.map((d, index) => {
    const x = paddingX + (index / (chartData.length - 1)) * (chartWidth - paddingX * 2)
    const y = chartHeight - paddingY - (d.count / maxCount) * (chartHeight - paddingY * 2)
    return { x, y, label: d.label, count: d.count }
  }) || []

  const pathD = points.reduce((acc, p, index) => {
    return acc + `${index === 0 ? 'M' : 'L'} ${p.x} ${p.y} `
  }, '')

  const areaD = pathD ? `${pathD} L ${points[points.length - 1].x} ${chartHeight - paddingY} L ${points[0].x} ${chartHeight - paddingY} Z` : ''

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-800 tracking-tight">แดชบอร์ดสถิติระบบ</h1>
          <p className="text-slate-500 text-sm mt-0.5">สรุปยอดการเข้าชม ค้นหา และวิเคราะห์ข้อมูลในระบบ UTTGO</p>
        </div>
        <div className="flex gap-2.5">
          <Link to="/admin/listings/new" className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-xl transition-all shadow-md shadow-blue-500/20 active:scale-95">
            <i className="fa fa-plus"></i> เพิ่มสถานที่
          </Link>
          <Link to="/admin/blogs/new" className="inline-flex items-center gap-2 px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold rounded-xl transition-all shadow-md shadow-purple-500/20 active:scale-95">
            <i className="fa fa-plus"></i> เพิ่มบทความ
          </Link>
        </div>
      </div>

      {/* Grid statistics summary - Entities */}
      <div>
        <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-3 flex items-center gap-1.5">
          <i className="fa fa-database"></i> ข้อมูลภาพรวมระบบ
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard icon="fa-list" label="สถานที่ท่องเที่ยว" value={data?.counts.listings_all ?? 0}
            sub={`เปิดใช้งานอยู่: ${data?.counts.listings_active.toLocaleString()}`} color="bg-blue-500" to="/admin/listings" />
          <StatCard icon="fa-newspaper-o" label="บทความทั้งหมด" value={data?.counts.blogs_all ?? 0}
            sub={`เผยแพร่แล้ว: ${data?.counts.blogs_active.toLocaleString()}`} color="bg-purple-500" to="/admin/blogs" />
          <StatCard icon="fa-users" label="สมาชิกในระบบ" value={data?.counts.members_all ?? 0}
            sub={`สถานะปกติ: ${data?.counts.members_active.toLocaleString()} บัญชี`} color="bg-green-500" to="/admin/settings" />
          <StatCard icon="fa-eye" label="ยอดเข้าชมสะสม" value={data?.totals.all ?? 0}
            sub={`สถานที่: ${data?.totals.listings.toLocaleString()} | บล็อก: ${data?.totals.blogs.toLocaleString()}`} color="bg-orange-500" to="/admin/listings" />
        </div>
      </div>

      {/* Grid statistics summary - Traffic Timeframes */}
      <div>
        <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-3 flex items-center gap-1.5">
          <i className="fa fa-line-chart"></i> สถิติยอดชมแยกตามช่วงเวลา
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard icon="fa-bolt" label="ยอดเข้าชมวันนี้" value={data?.totals.today ?? 0}
            sub="สถิติเฉพาะวันนี้" color="bg-cyan-500" to="/admin/listings" />
          <StatCard icon="fa-history" label="ยอดเข้าชมเมื่อวาน" value={data?.totals.yesterday ?? 0}
            sub="ยอดสถิติย้อนหลัง 1 วัน" color="bg-indigo-500" to="/admin/listings" />
          <StatCard icon="fa-calendar" label="ยอดเข้าชมเดือนนี้" value={data?.totals.month ?? 0}
            sub="ยอดรวมทั้งเดือนปัจจุบัน" color="bg-rose-500" to="/admin/listings" />
          <StatCard icon="fa-globe" label="ยอดเข้าชมปีนี้" value={data?.totals.year ?? 0}
            sub="ยอดรวมปีปัจจุบัน" color="bg-emerald-500" to="/admin/listings" />
        </div>
      </div>

      {/* Interactive Line Chart Card */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 border-b pb-4">
          <div>
            <h2 className="text-base font-bold text-slate-800">กราฟสรุปสถิติมุมมองผู้เยี่ยมชม</h2>
            <p className="text-xs text-slate-400">ชาร์ตวิเคราะห์ข้อมูลจำนวนหน้าเว็บที่เข้าชมย้อนหลัง</p>
          </div>
          <div className="flex items-center gap-1 bg-slate-50 p-1 rounded-xl border border-slate-100 text-xs font-bold shrink-0">
            <button
              onClick={() => setTimeframe('daily')}
              className={`px-3.5 py-1.5 rounded-lg transition-all ${timeframe === 'daily' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
            >
              รายวัน (30 วัน)
            </button>
            <button
              onClick={() => setTimeframe('monthly')}
              className={`px-3.5 py-1.5 rounded-lg transition-all ${timeframe === 'monthly' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
            >
              รายเดือน (12 เดือน)
            </button>
            <button
              onClick={() => setTimeframe('yearly')}
              className={`px-3.5 py-1.5 rounded-lg transition-all ${timeframe === 'yearly' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
            >
              รายปี (ทั้งหมด)
            </button>
          </div>
        </div>

        {/* SVG Responsive Area/Line Chart */}
        <div className="relative w-full">
          <svg
            viewBox={`0 0 ${chartWidth} ${chartHeight}`}
            className="w-full h-64 overflow-visible"
          >
            <defs>
              <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#3b82f6" />
                <stop offset="100%" stopColor="#1d4ed8" />
              </linearGradient>
              <linearGradient id="areaGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.25" />
                <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.0" />
              </linearGradient>
            </defs>

            {/* Horizontal Grid lines */}
            {[0, 0.25, 0.5, 0.75, 1].map((ratio, idx) => {
              const y = paddingY + ratio * (chartHeight - paddingY * 2)
              const val = Math.round(maxCount - ratio * maxCount)
              return (
                <g key={idx} className="opacity-40">
                  <line
                    x1={paddingX}
                    y1={y}
                    x2={chartWidth - paddingX}
                    y2={y}
                    stroke="#e2e8f0"
                    strokeDasharray="4,4"
                  />
                  <text
                    x={paddingX - 10}
                    y={y + 4}
                    className="text-[9px] fill-slate-400 font-semibold text-right"
                    textAnchor="end"
                  >
                    {val.toLocaleString()}
                  </text>
                </g>
              )
            })}

            {/* Render Area Fill */}
            {areaD && <path d={areaD} fill="url(#areaGradient)" />}

            {/* Render Line Plot */}
            {pathD && (
              <path
                d={pathD}
                fill="none"
                stroke="url(#chartGradient)"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}

            {/* Timeline X-Axis labels (Render a subset for readability) */}
            {points.map((p, idx) => {
              // Show label on specific interval based on dataset size
              const step = Math.ceil(points.length / 8)
              if (idx % step !== 0 && idx !== points.length - 1) return null

              return (
                <text
                  key={idx}
                  x={p.x}
                  y={chartHeight - 10}
                  className="text-[9px] fill-slate-400 font-bold"
                  textAnchor="middle"
                >
                  {p.label}
                </text>
              )
            })}

            {/* Interaction points (circles) */}
            {points.map((p, idx) => (
              <circle
                key={idx}
                cx={p.x}
                cy={p.y}
                r={hoveredPoint?.x === p.x ? 6 : 4}
                className={`cursor-pointer transition-all ${
                  hoveredPoint?.x === p.x ? 'fill-blue-600 stroke-white stroke-2 shadow-lg' : 'fill-blue-500 hover:fill-blue-600'
                }`}
                onMouseEnter={() => setHoveredPoint(p)}
                onMouseLeave={() => setHoveredPoint(null)}
              />
            ))}
          </svg>

          {/* Dynamic interactive tooltip */}
          {hoveredPoint && (
            <div
              className="absolute bg-slate-800 text-white px-3 py-1.5 rounded-xl shadow-xl text-xs pointer-events-none z-50 transform -translate-x-1/2 -translate-y-full flex flex-col font-bold"
              style={{
                left: `${(hoveredPoint.x / chartWidth) * 100}%`,
                top: `${(hoveredPoint.y / chartHeight) * 100 - 4}%`,
              }}
            >
              <span className="text-[10px] text-slate-300 font-medium">{hoveredPoint.label}</span>
              <span>{hoveredPoint.count.toLocaleString()} วิว</span>
            </div>
          )}
        </div>
      </div>

      {/* Grid for side-by-side popular items list */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Popular Listings */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
            <h3 className="font-bold text-slate-700 flex items-center gap-2">
              <i className="fa fa-fire text-orange-500"></i>สถานที่ยอดนิยม (Top 5)
            </h3>
            <span className="text-[10px] bg-slate-200 text-slate-600 font-bold px-2 py-0.5 rounded-full uppercase">ยอดชมจริง</span>
          </div>
          <div className="divide-y divide-slate-100">
            {data?.top_listings.map((item, idx) => (
              <div key={item.id} className="flex items-center gap-4 px-5 py-3.5 hover:bg-slate-50 transition-colors">
                <span className={`w-6 h-6 rounded-lg flex items-center justify-center text-xs font-bold text-white shrink-0 ${idx === 0 ? 'bg-amber-400' : idx === 1 ? 'bg-slate-400' : idx === 2 ? 'bg-amber-700' : 'bg-slate-200 text-slate-600'}`}>
                  {idx + 1}
                </span>
                <span className="flex-1 text-sm text-slate-700 font-semibold line-clamp-1">{item.title}</span>
                <span className="text-xs text-blue-600 font-bold shrink-0">
                  <i className="fa fa-eye mr-1"></i>{item.count.toLocaleString()}
                </span>
                <Link to={`/admin/listings/${item.id}/edit`} className="text-xs text-slate-400 hover:text-blue-600 font-bold shrink-0">
                  <i className="fa fa-pencil"></i>
                </Link>
              </div>
            ))}
            {(!data?.top_listings || data.top_listings.length === 0) && (
              <div className="py-10 text-center text-xs text-slate-400 font-medium">ยังไม่มีข้อมูลยอดวิว</div>
            )}
          </div>
        </div>

        {/* Popular Blogs */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
            <h3 className="font-bold text-slate-700 flex items-center gap-2">
              <i className="fa fa-newspaper-o text-purple-500"></i>บทความยอดนิยม (Top 5)
            </h3>
            <span className="text-[10px] bg-slate-200 text-slate-600 font-bold px-2 py-0.5 rounded-full uppercase">ยอดชมจริง</span>
          </div>
          <div className="divide-y divide-slate-100">
            {data?.top_blogs.map((item, idx) => (
              <div key={item.id} className="flex items-center gap-4 px-5 py-3.5 hover:bg-slate-50 transition-colors">
                <span className={`w-6 h-6 rounded-lg flex items-center justify-center text-xs font-bold text-white shrink-0 ${idx === 0 ? 'bg-amber-400' : idx === 1 ? 'bg-slate-400' : idx === 2 ? 'bg-amber-700' : 'bg-slate-200 text-slate-600'}`}>
                  {idx + 1}
                </span>
                <span className="flex-1 text-sm text-slate-700 font-semibold line-clamp-1">{item.title}</span>
                <span className="text-xs text-purple-600 font-bold shrink-0">
                  <i className="fa fa-eye mr-1"></i>{item.count.toLocaleString()}
                </span>
                <Link to={`/admin/blogs/${item.id}/edit`} className="text-xs text-slate-400 hover:text-purple-600 font-bold shrink-0">
                  <i className="fa fa-pencil"></i>
                </Link>
              </div>
            ))}
            {(!data?.top_blogs || data.top_blogs.length === 0) && (
              <div className="py-10 text-center text-xs text-slate-400 font-medium">ยังไม่มีข้อมูลยอดวิว</div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

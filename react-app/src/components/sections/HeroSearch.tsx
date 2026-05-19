import SearchInput from '@/components/ui/SearchInput'
import { useSiteSettings } from '@/hooks/useSiteSettings'
import { defaultSiteSettings } from '@/types/settings'

export default function HeroSearch() {
  const { data } = useSiteSettings()
  const settings = data ?? defaultSiteSettings

  return (
    <div className="relative py-16 px-4 text-center overflow-hidden" style={{ background: `linear-gradient(135deg, ${settings.color_primary}, ${settings.color_secondary})` }}>
      <div className="absolute inset-0 opacity-10 bg-[url('/img/hero-bg.jpg')] bg-cover bg-center"></div>
      <div className="relative max-w-2xl mx-auto">
        <h1 className="text-3xl md:text-4xl font-bold text-white mb-3 drop-shadow">
          <i className="fa fa-map-marker mr-2"></i>{settings.site_name}
        </h1>
        <p className="text-blue-100 mb-7 text-lg">{settings.site_tagline} — สถานที่ อาหาร ที่พัก</p>
        <div className="hidden md:flex justify-center">
          <SearchInput large />
        </div>
        <div className="flex justify-center gap-4 mt-6 text-blue-100 text-sm flex-wrap">
          <a href="/travel" className="hover:text-white transition-colors"><i className="fa fa-camera mr-1"></i>ที่เที่ยว</a>
          <a href="/hotel" className="hover:text-white transition-colors"><i className="fa fa-bed mr-1"></i>ที่พัก</a>
          <a href="/food" className="hover:text-white transition-colors"><i className="fa fa-cutlery mr-1"></i>อาหาร</a>
          <a href="/blogs" className="hover:text-white transition-colors"><i className="fa fa-newspaper-o mr-1"></i>บทความ</a>
        </div>
      </div>
    </div>
  )
}

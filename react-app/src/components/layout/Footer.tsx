import { Link } from 'react-router-dom'
import { useSiteSettings } from '@/hooks/useSiteSettings'
import { defaultSiteSettings } from '@/types/settings'

export default function Footer() {
  const { data } = useSiteSettings()
  const settings = data ?? defaultSiteSettings
  const socialLinks = [
    { href: settings.fb_url, label: 'Facebook', icon: 'fa-facebook' },
    { href: settings.line_url, label: 'LINE', icon: 'fa-comment' },
    { href: settings.ig_url, label: 'Instagram', icon: 'fa-instagram' },
    { href: settings.youtube_url, label: 'YouTube', icon: 'fa-youtube-play' },
  ].filter(link => link.href)

  return (
    <footer className="mt-12 border-t py-8" style={{ borderColor: 'var(--border)', background: 'var(--card)' }}>
      <div className="max-w-7xl mx-auto px-4">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-6">
          <div>
            <h3 className="font-semibold text-sm mb-3 text-blue-900 ">สถานที่</h3>
            <ul className="space-y-1.5 text-sm" style={{ color: 'var(--muted)' }}>
              <li><Link to="/travel" className="hover:text-blue-600">ที่เที่ยว</Link></li>
              <li><Link to="/hotel" className="hover:text-blue-600">ที่พัก</Link></li>
              <li><Link to="/food" className="hover:text-blue-600">อาหาร</Link></li>
              <li><Link to="/category" className="hover:text-blue-600">หมวดหมู่</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold text-sm mb-3 text-blue-900 ">สำรวจ</h3>
            <ul className="space-y-1.5 text-sm" style={{ color: 'var(--muted)' }}>
              <li><Link to="/latest" className="hover:text-blue-600">ล่าสุด</Link></li>
              <li><Link to="/popular" className="hover:text-blue-600">ยอดนิยม</Link></li>
              <li><Link to="/featured" className="hover:text-blue-600">แนะนำ</Link></li>
              <li><Link to="/official" className="hover:text-blue-600">ทางการ</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold text-sm mb-3 text-blue-900 ">ข้อมูล</h3>
            <ul className="space-y-1.5 text-sm" style={{ color: 'var(--muted)' }}>
              <li><Link to="/blogs" className="hover:text-blue-600">บทความ</Link></li>
              <li><Link to="/keywords" className="hover:text-blue-600">คำค้นหา</Link></li>
              <li><Link to="/maps" className="hover:text-blue-600">แผนที่</Link></li>
              <li><Link to="/advertising" className="hover:text-blue-600">โฆษณา</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold text-sm mb-3 text-blue-900 ">{settings.site_name}</h3>
            <p className="text-sm leading-6" style={{ color: 'var(--muted)' }}>{settings.about_text || settings.site_description}</p>
            {(settings.contact_phone || settings.contact_email) && (
              <ul className="space-y-1.5 text-sm mt-3" style={{ color: 'var(--muted)' }}>
                {settings.contact_phone && <li><i className="fa fa-phone mr-1"></i>{settings.contact_phone}</li>}
                {settings.contact_email && <li><i className="fa fa-envelope mr-1"></i>{settings.contact_email}</li>}
              </ul>
            )}
            {socialLinks.length > 0 && (
              <div className="flex gap-2 mt-3">
                {socialLinks.map(link => (
                  <a key={link.label} href={link.href} target="_blank" rel="noreferrer" className="w-8 h-8 rounded-full inline-flex items-center justify-center bg-slate-100  hover:bg-blue-100  transition-colors" aria-label={link.label}>
                    <i className={`fa ${link.icon} text-sm`}></i>
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>
        <div className="border-t pt-4 text-center text-xs" style={{ borderColor: 'var(--border)', color: 'var(--muted)' }}>
          © {new Date().getFullYear()} {settings.copyright || settings.site_name} — {settings.site_tagline}
        </div>
      </div>
    </footer>
  )
}

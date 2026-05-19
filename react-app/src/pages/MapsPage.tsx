import { Helmet } from 'react-helmet-async'

export default function MapsPage() {
  return (
    <>
      <Helmet><title>แผนที่ — UTTGO</title></Helmet>
      <div className="max-w-7xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold mb-6"><i className="fa fa-map mr-2 text-blue-900 "></i>แผนที่</h1>
        <div className="rounded-xl overflow-hidden border" style={{ borderColor: 'var(--border)' }}>
          <iframe
            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d122048.08714287!2d100.0688!3d17.6200!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x30de5e47a4413c11%3A0x7c1b5c8e5f7d3f01!2z4Lit4Li14LiB4Liy4Lij!5e0!3m2!1sth!2sth!4v1620000000000!5m2!1sth!2sth"
            width="100%"
            height="500"
            style={{ border: 0 }}
            allowFullScreen
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            title="แผนที่อุตรดิตถ์"
          />
        </div>
      </div>
    </>
  )
}

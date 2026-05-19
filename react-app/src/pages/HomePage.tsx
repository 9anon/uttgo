import { useQuery } from '@tanstack/react-query'
import { Helmet } from 'react-helmet-async'
import api from '@/utils/api'
import { useAmphoe } from '@/context/AmphoeContext'
import HeroSearch from '@/components/sections/HeroSearch'
import PostSection from '@/components/sections/PostSection'
import ErrorMessage from '@/components/ui/ErrorMessage'
import { useSiteSettings } from '@/hooks/useSiteSettings'
import { defaultSiteSettings } from '@/types/settings'
import { CardSkeleton } from '@/components/ui/Skeleton'
import { JsonLd, websiteSchema } from '@/components/seo/JsonLd'

export default function HomePage() {
  const { selectedAmphoe } = useAmphoe()
  const { data: siteSettings } = useSiteSettings()
  const settings = siteSettings ?? defaultSiteSettings
  const amphoeId = selectedAmphoe?.id ?? 0

  const { data, isLoading, isError } = useQuery({
    queryKey: ['home', amphoeId],
    queryFn: () => api.get('/api/home.php', { params: amphoeId ? { amphoe_id: amphoeId } : {} }).then(r => r.data),
  })

  return (
    <>
      <Helmet>
        <title>{settings.meta_title || `${settings.site_name} — ${settings.site_tagline}`}</title>
        <meta name="description" content={settings.meta_description || settings.site_description} />
        <link rel="canonical" href="https://www.uttgo.com/" />
      </Helmet>
      {websiteSchema({
        siteName: settings.site_name,
        siteDescription: settings.meta_description || settings.site_description,
        fbUrl: settings.fb_url,
        lineUrl: settings.line_url,
        igUrl: settings.ig_url,
        youtubeUrl: settings.youtube_url,
      }).map((schema, i) => (
        <JsonLd key={i} schema={schema} />
      ))}
      <HeroSearch />
      <div className="max-w-7xl mx-auto px-4 py-10">
        {isLoading && (
          <div className="space-y-12">
            {[1, 2, 3].map((s) => (
              <div key={s}>
                <div className="flex justify-between items-center mb-5">
                  <div className="h-8 w-48 bg-gray-200  animate-pulse rounded-md"></div>
                  <div className="h-4 w-20 bg-gray-200  animate-pulse rounded-md"></div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
                  {[1, 2, 3, 4].map((i) => <CardSkeleton key={i} />)}
                </div>
              </div>
            ))}
          </div>
        )}
        {isError && <ErrorMessage />}
        {data && (
          <>
            <PostSection title="ที่เที่ยว" icon="fa-camera" items={data.travel} seeAllHref="/travel" />
            <PostSection title="ที่พัก โรงแรม รีสอร์ท" icon="fa-bed" items={data.hotel} seeAllHref="/hotel" />
            <PostSection title="อาหาร ร้านอาหาร" icon="fa-cutlery" items={data.food} seeAllHref="/food" />
          </>
        )}
      </div>
    </>
  )
}

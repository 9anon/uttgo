const SITE_URL = 'https://www.uttgo.com'

export function JsonLd({ schema }: { schema: object }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  )
}

// ── Breadcrumb ────────────────────────────────────────────────────────────────
export function breadcrumbSchema(items: { name: string; url: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.name,
      item: item.url.startsWith('http') ? item.url : `${SITE_URL}${item.url}`,
    })),
  }
}

// ── LocalBusiness / TouristAttraction ────────────────────────────────────────
interface ListingSchemaOptions {
  title: string
  description: string
  image: string
  slug: string
  tel?: string
  latitude?: string
  longitude?: string
  amphoe_name?: string
  cat_name?: string
  openingHours?: string | null
}

export function listingSchema(listing: ListingSchemaOptions) {
  const url = `${SITE_URL}/listing/${listing.slug}`
  const imageUrl = listing.image ? `${SITE_URL}/postImage/${listing.image}` : undefined

  const schema: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': ['TouristAttraction', 'LocalBusiness'],
    name: listing.title,
    description: listing.description?.slice(0, 300) || undefined,
    url,
    ...(imageUrl && { image: imageUrl }),
    address: {
      '@type': 'PostalAddress',
      addressLocality: listing.amphoe_name || 'อุตรดิตถ์',
      addressRegion: 'อุตรดิตถ์',
      addressCountry: 'TH',
    },
    ...(listing.tel && { telephone: listing.tel }),
    ...(listing.latitude && listing.longitude && {
      geo: {
        '@type': 'GeoCoordinates',
        latitude: parseFloat(listing.latitude),
        longitude: parseFloat(listing.longitude),
      },
    }),
    ...(listing.openingHours && { openingHours: listing.openingHours }),
    touristType: { '@type': 'Audience', audienceType: 'Tourist' },
    containedInPlace: {
      '@type': 'AdministrativeArea',
      name: 'จังหวัดอุตรดิตถ์',
    },
  }

  return schema
}

// ── BlogPosting ───────────────────────────────────────────────────────────────
interface BlogSchemaOptions {
  id: number
  title: string
  paragraph: string
  cover: string
  date_thai?: string
  cat_name?: string
}

export function blogPostingSchema(blog: BlogSchemaOptions) {
  const url = `${SITE_URL}/blog/${blog.id}`
  const imageUrl = blog.cover ? `${SITE_URL}/blogImage/${blog.cover}` : undefined

  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: blog.title,
    description: blog.paragraph?.slice(0, 300) || undefined,
    url,
    ...(imageUrl && {
      image: { '@type': 'ImageObject', url: imageUrl },
    }),
    author: {
      '@type': 'Organization',
      name: 'UTTGO',
      url: SITE_URL,
    },
    publisher: {
      '@type': 'Organization',
      name: 'UTTGO',
      url: SITE_URL,
      logo: { '@type': 'ImageObject', url: `${SITE_URL}/img/logo.png` },
    },
    mainEntityOfPage: { '@type': 'WebPage', '@id': url },
    ...(blog.cat_name && { articleSection: blog.cat_name }),
    inLanguage: 'th',
  }
}

// ── WebSite + Organization (HomePage) ────────────────────────────────────────
interface SiteSchemaOptions {
  siteName: string
  siteDescription: string
  fbUrl?: string
  lineUrl?: string
  igUrl?: string
  youtubeUrl?: string
}

export function websiteSchema(opts: SiteSchemaOptions) {
  const sameAs = [opts.fbUrl, opts.lineUrl, opts.igUrl, opts.youtubeUrl].filter(Boolean)

  return [
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: opts.siteName,
      url: SITE_URL,
      description: opts.siteDescription,
      potentialAction: {
        '@type': 'SearchAction',
        target: { '@type': 'EntryPoint', urlTemplate: `${SITE_URL}/search/{search_term_string}` },
        'query-input': 'required name=search_term_string',
      },
      inLanguage: 'th',
    },
    {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: opts.siteName,
      url: SITE_URL,
      logo: { '@type': 'ImageObject', url: `${SITE_URL}/img/logo.png` },
      description: opts.siteDescription,
      areaServed: {
        '@type': 'AdministrativeArea',
        name: 'จังหวัดอุตรดิตถ์',
      },
      ...(sameAs.length > 0 && { sameAs }),
    },
  ]
}

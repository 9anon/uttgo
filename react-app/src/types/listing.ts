export interface Keyword {
  name: string
  slug: string
}

export interface Listing {
  id: number
  title: string
  slug: string
  image: string
  description: string
  description_html?: string
  cat_id: number
  cat_name: string
  amphoe_id: number
  amphoe_name: string
  featured: boolean
  official: boolean
  view: number
  love: number
  tel: string
  link: string
  link_map?: string
  latitude?: string
  longitude?: string
  hours?: string
  days?: string
  date: string
  keywords?: Keyword[]
  gallery?: string[]
}

export interface PaginatedResponse<T> {
  items: T[]
  total: number
  page: number
  limit: number
  has_more: boolean
}

export interface SearchSuggestion {
  title: string
  type: 'listing' | 'blog' | 'category'
}

export interface PopularItem {
  rank: number
  type: 'listing' | 'blog'
  id: number
  title: string
  slug: string
  image: string
  view: number
  featured: boolean
  amphoe_name: string
}

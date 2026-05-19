import { useEffect } from 'react'
import { useQuery } from '@tanstack/react-query'
import api from '@/utils/api'
import { defaultSiteSettings, type SiteSettings } from '@/types/settings'

export function useSiteSettings() {
  return useQuery<SiteSettings>({
    queryKey: ['site-settings'],
    queryFn: () => api.get('/api/settings.php').then(r => ({ ...defaultSiteSettings, ...r.data })),
    staleTime: 10 * 60 * 1000,
  })
}

export function useApplySiteSettings() {
  const { data } = useSiteSettings()
  const settings = data ?? defaultSiteSettings

  useEffect(() => {
    const root = document.documentElement
    root.style.setProperty('--primary', settings.color_primary)
    root.style.setProperty('--secondary', settings.color_secondary)
    root.style.setProperty('--accent', settings.color_accent)
  }, [settings.color_primary, settings.color_secondary, settings.color_accent])

  return settings
}

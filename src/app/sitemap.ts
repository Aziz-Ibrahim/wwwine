import type { MetadataRoute } from 'next'
import { getAllAppellationDetails } from '@/lib/data'
import { wineRegister } from '@/lib/wine-register'

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = 'https://www.wwwine.co.uk'

  const appellationRoutes = getAllAppellationDetails().map(app => ({
    url: `${baseUrl}/appellations/${app.id}`,
    changeFrequency: 'monthly' as const,
    priority: 0.8,
  }))

  return [
    { url: baseUrl,                         changeFrequency: 'weekly',  priority: 1   },
    { url: `${baseUrl}/appellations`,       changeFrequency: 'monthly', priority: 0.9 },
    { url: `${baseUrl}/about`,              changeFrequency: 'yearly',  priority: 0.6 },
    { url: `${baseUrl}/for-wine-businesses`, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${baseUrl}/contact`,            changeFrequency: 'yearly',  priority: 0.5 },
    { url: `${baseUrl}/wine-guide`,         changeFrequency: 'monthly', priority: 0.6 },
    { url: `${baseUrl}/privacy`,            changeFrequency: 'yearly',  priority: 0.3 },
    { url: `${baseUrl}/terms`,              changeFrequency: 'yearly',  priority: 0.3 },
    ...appellationRoutes,
    ...wineRegister.map(region => ({ url: `${baseUrl}/regions/${region.id}`, changeFrequency: 'monthly' as const, priority: 0.6 })),
  ]
}

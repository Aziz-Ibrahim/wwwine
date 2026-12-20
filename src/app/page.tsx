import { allRegions, buildCountries, getAllAppellations } from '@/lib/data'
import AtlasClient from '@/components/AtlasClient'
import type { AppView } from '@/types'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  alternates: { canonical: '/' },
  openGraph: {
    title: 'World Wide Wine Atlas',
    description: 'Explore the world\'s great wine regions, appellations, and notable houses.',
    type: 'website',
    images: [{ url: '/wwwine-logo.png', width: 1200, height: 630, alt: 'World Wide Wine Atlas' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'World Wide Wine Atlas',
    description: 'Explore the world\'s great wine regions, appellations, and notable houses.',
    images: ['/wwwine-logo.png'],
  },
}

const views: AppView[] = ['map', 'compare', 'food', 'match']

const baseUrl = 'https://www.wwwine.co.uk'

function jsonLdHome() {
  const countries = buildCountries()
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Wine Regions & Appellations',
    description: 'Browse wine regions and appellations by country',
    numberOfItems: countries.length,
    itemListElement: countries.map((country, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      item: {
        '@type': 'Place',
        name: country.name,
        url: baseUrl + '/appellations?country=' + country.code.toLowerCase(),
        containedInPlace: {
          '@type': 'Country',
          name: country.name,
        },
      },
    })),
  }
}

export default function Home({ searchParams }: { searchParams: { view?: string } }) {
  const initialView = views.includes(searchParams.view as AppView)
    ? searchParams.view as AppView
    : 'map'

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdHome()) }}
      />
      <AtlasClient
        regions={allRegions}
        countries={buildCountries()}
        allAppellations={getAllAppellations()}
        initialView={initialView}
      />
    </>
  )
}

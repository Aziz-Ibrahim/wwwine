import type { Metadata, Route } from 'next'
import { notFound } from 'next/navigation'
import Footer from '@/components/Footer'
import LegalHeader from '@/components/LegalHeader'
import AppellationGuide from '@/components/AppellationGuide'
import { getAllAppellationDetails, getAppellationById } from '@/lib/data'
import { wineRegister, getRegisteredRegionGuides } from '@/lib/wine-register'
import styles from '../appellations.module.css'

const baseUrl = 'https://www.wwwine.co.uk'

type Props = { params: { id: string } }

export const dynamicParams = false

export function generateStaticParams() {
  return getAllAppellationDetails().map(app => ({ id: app.id }))
}

export function generateMetadata({ params }: Props): Metadata {
  const app = getAppellationById(params.id)
  if (!app) return { title: 'Appellation Not Found | wwwine' }

  const title = `${app.name} ${app.type} Wine Guide | ${app.regionName}, ${app.country} | wwwine`
  const description = `${app.name} ${app.type} in ${app.regionName}, ${app.country}: grapes, terroir, tasting profile, food pairings, serving temperature, ageing potential, vintages, and producers.`

  return {
    title, description,
    keywords: [app.name, app.type, app.regionName, app.country, ...app.grapes, 'wine appellation', 'wine guide'],
    alternates: { canonical: `/appellations/${app.id}` },
    openGraph: { title, description, url: `/appellations/${app.id}`, type: 'article', images: [{ url: app.image, width: 1200, height: 630, alt: `${app.name} wine colour` }] },
    twitter: { card: 'summary_large_image', title, description, images: [app.image] },
  }
}

function jsonLdFor(app: NonNullable<ReturnType<typeof getAppellationById>>) {
  const productSchema = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: `${app.name} ${app.type}`,
    description: app.description,
    image: baseUrl + app.image,
    brand: {
      '@type': 'Brand',
      name: app.regionName,
    },
    category: 'Wine',
    ...(app.grapes.length > 0 && {
      material: app.grapes.map(grape => ({ '@type': 'DefinedTerm', termCode: grape, name: grape })),
    }),
    ...(app.servingTemp && {
      additionalProperty: [
        { '@type': 'PropertyValue', name: 'Serving Temperature', value: app.servingTemp },
        { '@type': 'PropertyValue', name: 'Ageing Potential', value: app.agingPotential },
        ...(app.color ? [{ '@type': 'PropertyValue', name: 'Wine Colour', value: app.color }] : []),
      ],
    }),
    ...(app.tastingProfile && {
      review: {
        '@type': 'Review',
        reviewBody: app.tastingProfile.style,
        reviewRating: {
          '@type': 'Rating',
          ratingValue: app.tastingProfile.body,
          bestRating: 5,
          worstRating: 1,
          ratingExplanation: 'Body scale 1-5',
        },
      },
    }),
    offers: {
      '@type': 'AggregateOffer',
      availability: 'https://schema.org/InStock',
      priceCurrency: 'GBP',
      description: 'Available from various retailers',
      url: baseUrl + '/appellations/' + app.id,
    },
  }

  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: `${app.name} ${app.type} Wine Guide`,
    description: app.description,
    image: baseUrl + app.image,
    about: [
      { '@type': 'Place', name: `${app.name}, ${app.regionName}, ${app.country}`,
        geo: { '@type': 'GeoCoordinates', latitude: app.coordinates.lat, longitude: app.coordinates.lng } },
      ...app.grapes.map(grape => ({ '@type': 'Thing', name: grape })),
    ],
    isPartOf: { '@type': 'WebSite', name: 'wwwine' },
    publisher: {
      '@type': 'Organization',
      name: 'World Wide Wine',
      logo: { '@type': 'ImageObject', url: baseUrl + '/wwwine-logo.png' },
    },
    datePublished: new Date().toISOString().split('T')[0],
    dateModified: new Date().toISOString().split('T')[0],
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': baseUrl + '/appellations/' + app.id,
    },
  }

  return [articleSchema, productSchema]
}

export default function AppellationPage({ params }: Props) {
  const app = getAppellationById(params.id)
  if (!app) notFound()

  const related = getAllAppellationDetails()
    .filter(item => item.regionId === app.regionId && item.id !== app.id)
    .slice(0, 5)
  const catalogueRegion = wineRegister.find(region => app.registeredRegionIds?.includes(region.id))
    || wineRegister.find(region => getRegisteredRegionGuides(region).some(wine => wine.id === app.id))

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdFor(app)) }}
      />
      <main className={styles.page}>
        <LegalHeader />
        <AppellationGuide app={app} related={related} backLabel={catalogueRegion ? `Back to ${catalogueRegion.name}` : `Back to ${app.country} appellations`} backHref={(catalogueRegion ? `/regions/${catalogueRegion.id}` : `/appellations?country=${app.countryCode}`) as Route} regionWines={catalogueRegion ? { name: catalogueRegion.name, wines: getRegisteredRegionGuides(catalogueRegion) } : undefined} />
        <Footer />
      </main>
    </>
  )
}

import type { Metadata, Viewport } from 'next'
// @ts-expect-error CSS side-effect imports are handled by Next.js.
import './globals.css'
import { ThemeProvider }   from '@/components/ThemeProvider'
import PrivacyPreferences  from '@/components/PrivacyPreferences'
import FontLoader from '@/components/FontLoader'

const baseUrl = 'https://wwwine.co.uk'

export const metadata: Metadata = {
  metadataBase: new URL(baseUrl),
  title: {
    default: 'wwwine — World Wide Wine Atlas',
    template: '%s | wwwine',
  },
  description: 'An interactive atlas of the world\'s great wine regions, appellations, mythology and notable houses.',
  keywords: ['wine', 'atlas', 'appellations', 'wine regions', 'Bordeaux', 'Burgundy', 'Napa', 'wine guide', 'food pairing', 'wine tasting'],
  authors: [{ name: 'World Wide Wine' }],
  creator: 'World Wide Wine',
  publisher: 'World Wide Wine',
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  openGraph: {
    title: 'wwwine — World Wide Wine Atlas',
    description: 'Explore the world\'s great wine regions, appellations, and notable houses.',
    type: 'website',
    locale: 'en_GB',
    url: baseUrl,
    siteName: 'wwwine',
    images: [
      {
        url: '/wwwine-logo.png',
        width: 1200,
        height: 630,
        alt: 'World Wide Wine Atlas',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'wwwine — World Wide Wine Atlas',
    description: 'Explore the world\'s great wine regions, appellations, and notable houses.',
    images: ['/wwwine-logo.png'],
    creator: '@wwwine_co_uk',
  },
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
      { url: '/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
      { url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
    ],
    shortcut: '/favicon.ico',
    apple: '/apple-touch-icon.png',
    other: [
      { rel: 'android-chrome-192x192', url: '/android-chrome-192x192.png', sizes: '192x192' },
      { rel: 'android-chrome-512x512', url: '/android-chrome-512x512.png', sizes: '512x512' },
      { rel: 'manifest', url: '/site.webmanifest' },
    ],
  },
  manifest: '/site.webmanifest',
  category: 'Food & Drink',
}

export const viewport: Viewport = {
  themeColor: '#7B1E24',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-GB" data-theme="light" suppressHydrationWarning>
      <head>
        <FontLoader />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'WebSite',
              name: 'World Wide Wine',
              alternateName: 'wwwine',
              url: baseUrl,
              logo: baseUrl + '/wwwine-logo.png',
              description: 'An interactive atlas of the world\'s great wine regions, appellations, mythology and notable houses.',
              publisher: {
                '@type': 'Organization',
                name: 'World Wide Wine',
                url: baseUrl,
                logo: {
                  '@type': 'ImageObject',
                  url: baseUrl + '/wwwine-logo.png',
                },
                sameAs: [
                  'https://www.instagram.com/wwwine.co.uk/',
                  'https://www.facebook.com/profile.php?id=61594993596073',
                ],
                contactPoint: {
                  '@type': 'ContactPoint',
                  telephone: '',
                  contactType: 'customer service',
                  availableLanguage: 'English',
                  url: baseUrl + '/contact',
                },
              },
              potentialAction: {
                '@type': 'SearchAction',
                target: {
                  '@type': 'EntryPoint',
                  urlTemplate: baseUrl + '/?q={search_term_string}',
                },
                'query-input': 'required name=search_term_string',
              },
              inLanguage: 'en-GB',
            }),
          }}
        />
      </head>
      <body>
        <ThemeProvider>
          {children}
          <PrivacyPreferences />
        </ThemeProvider>
      </body>
    </html>
  )
}

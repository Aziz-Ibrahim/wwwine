import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'wwwine Intelligence Dashboard',
  description: 'Anonymous, aggregated wine intent data for B2B clients.',
  robots: { index: false, follow: false },
  openGraph: {
    title: 'wwwine Intelligence Dashboard',
    description: 'Anonymous, aggregated wine intent data for B2B clients.',
    type: 'website',
    images: [{ url: '/wwwine-logo.png' }],
  },
}

export default function IntelligenceLayout({ children }: { children: React.ReactNode }) {
  return children
}
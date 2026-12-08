import type { Metadata } from 'next'
import Footer from '@/components/Footer'
import LegalHeader from '@/components/LegalHeader'
import GuideInterestForm from '@/components/GuideInterestForm'
import styles from '../info.module.css'

export const metadata: Metadata = {
  alternates: { canonical: '/wine-guide' },
  title: 'The New Wine Guide | wwwine',
  description: 'Register your interest in the upcoming World Wide Wine guide and hear when it is ready.',
  robots: { index: false, follow: true },
  openGraph: {
    title: 'The New Wine Guide | wwwine',
    description: 'Register your interest in the upcoming World Wide Wine guide and hear when it is ready.',
    type: 'website',
    images: [{ url: '/wwwine-logo.png', width: 1200, height: 630, alt: 'World Wide Wine Guide' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'The New Wine Guide | wwwine',
    description: 'Register your interest in the upcoming World Wide Wine guide and hear when it is ready.',
    images: ['/wwwine-logo.png'],
  },
}

export default function WineGuidePage() {
  return <div className={styles.page}>
    <LegalHeader />
    <main className={styles.main}>
      <p className={styles.eyebrow}>Coming soon</p>
      <h1 className={styles.title}>A new way into the world of wine.</h1>
      <p className={styles.lead}>We&apos;re working on a new wine guide: a considered companion for curious drinkers, built to make the world&apos;s wine regions easier to explore.</p>
      <div className={styles.rule} />
      <section className={styles.grid}>
        <h2 className={styles.sectionLabel}>Be first to know</h2>
        <div className={styles.copy}>
          <p>Tell us a little about your wine background. Your anonymous answers will help us shape the guide for the people who will use it.</p>
          <GuideInterestForm />
        </div>
      </section>
    </main>
    <Footer />
  </div>
}

'use client'

import { useEffect } from 'react'

const FONT_URL = 'https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600;1,9..40,400&family=EB+Garamond:ital,wght@0,400;0,600;1,400;1,600&display=swap'

export default function FontLoader() {
  useEffect(() => {
    // Preconnect to font origins
    const preconnect1 = document.createElement('link')
    preconnect1.rel = 'preconnect'
    preconnect1.href = 'https://fonts.googleapis.com'
    document.head.appendChild(preconnect1)

    const preconnect2 = document.createElement('link')
    preconnect2.rel = 'preconnect'
    preconnect2.href = 'https://fonts.gstatic.com'
    preconnect2.crossOrigin = 'anonymous'
    document.head.appendChild(preconnect2)

    // Preload font stylesheet
    const preload = document.createElement('link')
    preload.rel = 'preload'
    preload.as = 'style'
    preload.href = FONT_URL
    document.head.appendChild(preload)

    // Load font stylesheet asynchronously
    const link = document.createElement('link')
    link.rel = 'stylesheet'
    link.href = FONT_URL
    link.media = 'print'
    link.onload = () => {
      link.media = 'all'
    }
    document.head.appendChild(link)

    // Theme color meta tag
    const themeColor = document.createElement('meta')
    themeColor.name = 'theme-color'
    themeColor.content = '#7B1E24'
    document.head.appendChild(themeColor)

    // Favicon links
    const favicons = [
      { rel: 'icon', href: '/favicon.ico', sizes: 'any' },
      { rel: 'icon', href: '/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
      { rel: 'icon', href: '/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
      { rel: 'apple-touch-icon', href: '/apple-touch-icon.png', sizes: '180x180' },
      { rel: 'manifest', href: '/site.webmanifest' },
    ]

    const faviconLinks = favicons.map(fav => {
      const link = document.createElement('link')
      Object.entries(fav).forEach(([key, value]) => {
        link.setAttribute(key, value)
      })
      document.head.appendChild(link)
      return link
    })

    return () => {
      // React Strict Mode may run effect cleanup more than once in development.
      ;[preconnect1, preconnect2, preload, link, themeColor, ...faviconLinks].forEach(element => {
        if (element.parentNode === document.head) {
          document.head.removeChild(element)
        }
      })
    }
  }, [])

  return null
}

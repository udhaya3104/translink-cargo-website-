import type { Metadata, Viewport } from 'next'
import localFont from 'next/font/local'
import type { ReactNode } from 'react'
import { MotionProvider } from '@/components/animations/MotionProvider'
import { BookingProvider } from '@/components/booking/BookingProvider'
import { Footer } from '@/components/layout/Footer'
import { Header } from '@/components/layout/Header'
import { SiteConfigProvider } from '@/components/layout/SiteConfig'
import { hasOfficialDomain, site } from '@/config/site'
import './globals.css'

const manrope = localFont({ src: './fonts/manrope.woff2', variable: '--font-manrope', weight: '200 800', display: 'swap', adjustFontFallback: 'Arial' })
const inter = localFont({ src: './fonts/inter.woff2', variable: '--font-inter', weight: '100 900', display: 'swap', adjustFontFallback: 'Arial' })

export const metadata: Metadata = {
  metadataBase: new URL(hasOfficialDomain ? site.url : 'http://localhost:3100'),
  title: { default: site.title, template: '%s | TRANSLINK CARGO' },
  description: site.description,
  applicationName: site.name,
  openGraph: { type: 'website', siteName: site.name, title: site.title, description: site.description, locale: site.locale },
  twitter: { card: 'summary_large_image' },
  formatDetection: { telephone: false, email: false, address: false },
}
export const viewport: Viewport = { themeColor: '#04182b', width: 'device-width', initialScale: 1, viewportFit: 'cover' }

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-IN" className={`${manrope.variable} ${inter.variable}`} data-scroll-behavior="smooth">
      <body>
        <noscript>
          <style>{'[data-reveal]{opacity:1!important;transform:none!important}'}</style>
        </noscript>
        <a href="#main" className="sr-only z-[100] rounded-lg bg-midnight px-5 py-3 font-bold text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3">
          Skip to content
        </a>
        <SiteConfigProvider>
          <MotionProvider>
            <BookingProvider>
              <Header />
              <main id="main">{children}</main>
              <Footer />
            </BookingProvider>
          </MotionProvider>
        </SiteConfigProvider>
      </body>
    </html>
  )
}

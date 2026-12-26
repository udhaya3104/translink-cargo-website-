import type { Metadata } from 'next'
import { hasOfficialDomain, site } from '@/config/site'

/** Canonical URLs appear only once the official domain is configured. */
export function pageMeta(path: string, title: string, description: string, extra: Metadata = {}): Metadata {
  return {
    title,
    description,
    ...(hasOfficialDomain ? { alternates: { canonical: path } } : {}),
    openGraph: { type: 'website', siteName: site.name, locale: site.locale, title: `${title} | ${site.name}`, description, images: [{ url: '/opengraph-image.jpg', width: 1200, height: 630, alt: 'TRANSLINK CARGO container truck beside a port' }], ...(hasOfficialDomain ? { url: path } : {}) },
    ...extra,
  }
}

export function JsonLd({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }} />
}

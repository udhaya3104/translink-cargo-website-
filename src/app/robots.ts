import type { MetadataRoute } from 'next'
import { hasOfficialDomain, site } from '@/config/site'

/** Search engines are invited only on the official domain; previews stay out of the index. */
export default function robots(): MetadataRoute.Robots {
  return hasOfficialDomain ? { rules: { userAgent: '*', allow: '/', disallow: ['/api/', '/go/', '/book/success'] }, sitemap: `${site.url}/sitemap.xml` } : { rules: { userAgent: '*', disallow: '/' } }
}

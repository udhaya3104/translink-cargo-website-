import type { MetadataRoute } from 'next'
import { hasOfficialDomain, site } from '@/config/site'

const paths = ['', '/about', '/services', '/services/import', '/services/export', '/services/empty', '/how-it-works', '/transporters', '/download', '/book', '/book/import', '/book/export', '/contact', '/faq']

/** Empty until the official domain is configured, so no wrong address is ever published. */
export default function sitemap(): MetadataRoute.Sitemap {
  return hasOfficialDomain ? paths.map((p) => ({ url: `${site.url}${p}`, changeFrequency: 'monthly', priority: p === '' ? 1 : 0.7 })) : []
}

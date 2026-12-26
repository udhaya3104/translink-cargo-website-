'use client'
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import type { PublicSiteConfig } from '@/types/integration'

const none = { android: null, ios: null }
const fallback: PublicSiteConfig = {
  loaded: false,
  emptyBooking: false,
  booking: 'off',
  bookingEmailRequired: true,
  contact: false,
  route: false,
  apps: { customer: none, driver: none },
  containerSizes: null,
}
const Ctx = createContext<PublicSiteConfig>(fallback)
export const useSiteConfig = () => useContext(Ctx)

/** Pages stay static; run-time settings arrive from one small, cacheable request. */
export function SiteConfigProvider({ children }: { children: ReactNode }) {
  const [cfg, set] = useState(fallback)
  useEffect(() => {
    const c = new AbortController()
    fetch('/api/site-config', { signal: c.signal })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d && set({ ...d, loaded: true }))
      .catch(() => {})
    return () => c.abort()
  }, [])
  return <Ctx.Provider value={cfg}>{children}</Ctx.Provider>
}

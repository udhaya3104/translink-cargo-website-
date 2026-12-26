'use client'
import { useSiteConfig } from '@/components/layout/SiteConfig'
import { Out } from '@/components/ui/icons'
import { track } from '@/lib/analytics'

/** Opens the approved external portal, or says plainly that the link is not available yet. */
export function EmptyPortalButton() {
  const { loaded, emptyBooking } = useSiteConfig()
  if (loaded && !emptyBooking)
    return (
      <p role="status" className="max-w-[34em] rounded-2xl border border-amber/50 bg-[#14303a] px-5 py-4 text-ink">
        <strong className="font-display">The external booking portal link is not available yet.</strong> No request has been sent. Please check back soon.
      </p>
    )
  return (
    <a href="/go/empty" target="_blank" rel="noopener" className="btn btn-bright" onClick={() => track('empty_booking_redirect', { source: 'service' })}>
      Continue to Booking Portal <Out />
      <span className="sr-only">(opens an external website in a new tab)</span>
    </a>
  )
}

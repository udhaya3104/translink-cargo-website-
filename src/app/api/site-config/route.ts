import { NextResponse } from 'next/server'
import { appLinks, crmConfig, emptyBookingUrl, enquiryEndpoint } from '@/config/integrations'
import { fetchContainerSizes } from '@/lib/crm/containerTypes'
import type { PublicSiteConfig } from '@/types/integration'

export const dynamic = 'force-dynamic'

/** Booleans and public store links only – no credentials, hosts or endpoints. */
export async function GET() {
  const crm = crmConfig()
  const body: PublicSiteConfig = {
    loaded: true,
    emptyBooking: Boolean(emptyBookingUrl()),
    booking: crm.mode,
    bookingEmailRequired: crm.emailRequired,
    contact: Boolean(enquiryEndpoint('contact')),
    route: Boolean(enquiryEndpoint('route')),
    apps: appLinks(),
    containerSizes: await fetchContainerSizes(),
  }
  return NextResponse.json(body, { headers: { 'Cache-Control': 'public, max-age=60, stale-while-revalidate=300' } })
}

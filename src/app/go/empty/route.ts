import { emptyBookingUrl } from '@/config/integrations'

export const dynamic = 'force-dynamic'

/** Only ever leads to the approved portal from the server configuration. No request data is used. */
export function GET() {
  const url = emptyBookingUrl()
  return new Response(null, { status: 307, headers: { Location: url ?? '/services/empty?portal=unavailable', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' } })
}

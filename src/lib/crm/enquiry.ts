import 'server-only'
import { enquiryEndpoint, enquiryToken } from '@/config/integrations'
import { fail, ok } from '@/lib/api/guard'
import { once, PENDING } from '@/lib/api/dedupe'

/** Forwards a contact or route enquiry to its approved JSON endpoint. */
export async function forwardEnquiry(kind: 'contact' | 'route', data: object, requestId: string) {
  const url = enquiryEndpoint(kind)
  if (!url) return fail('NOT_CONFIGURED', 'Online enquiries are not connected yet. Your message was not sent.')
  const r = await once([`${kind}:${requestId}`], 12_000, async () => {
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Idempotency-Key': requestId, ...(enquiryToken() ? { Authorization: `Bearer ${enquiryToken()}` } : {}) },
        body: JSON.stringify({ type: kind, source: 'translink-cargo-website', requestId, ...data }),
        signal: AbortSignal.timeout(20_000),
        redirect: 'error',
        cache: 'no-store',
      })
      if (!res.ok) console.error(`[enquiry] ${kind} destination answered ${res.status}`)
      return { keep: res.ok, value: res.ok }
    } catch {
      console.error(`[enquiry] ${kind} destination unreachable`)
      return { keep: false, value: false }
    }
  })
  if (r === PENDING) return fail('TIMEOUT', 'This is taking longer than usual. Please try again – your message will not be sent twice.')
  return r ? ok({ ok: true }) : fail('UPSTREAM', 'Your message could not be delivered. Please try again.')
}

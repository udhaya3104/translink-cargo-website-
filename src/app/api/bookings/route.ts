import { createHash } from 'node:crypto'
import { crmConfig } from '@/config/integrations'
import { once, PENDING } from '@/lib/api/dedupe'
import { fail, ok, readJson } from '@/lib/api/guard'
import { sendBooking } from '@/lib/crm/booking'
import { bookingEnvelope, bookingSchema } from '@/lib/validation/booking'
import { fieldErrors } from '@/lib/validation/common'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function POST(req: Request) {
  const r = await readJson(req, 'booking')
  if ('error' in r) return r.error
  const env = bookingEnvelope.safeParse(r.body)
  if (!env.success || env.data.website) return fail('BAD_REQUEST', 'The request could not be read.')
  const parsed = bookingSchema.safeParse(r.body)
  if (!parsed.success) return fail('VALIDATION', 'Please check the highlighted fields.', fieldErrors(parsed.error))
  const c = crmConfig()
  if (c.emailRequired && !parsed.data.email) return fail('VALIDATION', 'Please check the highlighted fields.', { email: 'Enter your email address' })

  const { requestId } = env.data
  const print = createHash('sha256').update(JSON.stringify(parsed.data)).digest('hex')
  const result = await once([`booking:${requestId}`, `booking:${print}`], c.timeoutMs, async () => {
    const value = await sendBooking(parsed.data, requestId)
    return { keep: value.ok, value }
  })
  if (result === PENDING) return fail('TIMEOUT', 'The booking system is taking longer than usual. Press Submit again to check – your request will not be duplicated.')
  return result.ok ? ok(result, 201) : fail(result.code, result.message)
}

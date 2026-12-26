import { fail, readJson } from '@/lib/api/guard'
import { forwardEnquiry } from '@/lib/crm/enquiry'
import { bookingEnvelope } from '@/lib/validation/booking'
import { fieldErrors } from '@/lib/validation/common'
import { contactSchema } from '@/lib/validation/enquiry'

export const dynamic = 'force-dynamic'

export async function POST(req: Request) {
  const r = await readJson(req, 'contact', 5)
  if ('error' in r) return r.error
  const env = bookingEnvelope.safeParse(r.body)
  if (!env.success || env.data.website) return fail('BAD_REQUEST', 'The request could not be read.')
  const p = contactSchema.safeParse(r.body)
  if (!p.success) return fail('VALIDATION', 'Please check the highlighted fields.', fieldErrors(p.error))
  return forwardEnquiry('contact', p.data, env.data.requestId)
}

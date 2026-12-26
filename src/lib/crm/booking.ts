import 'server-only'
import { containerById } from '@/config/containers'
import { crmConfig } from '@/config/integrations'
import { routeCopy } from '@/lib/validation/booking'
import type { BookingAccepted, BookingRequest } from '@/types/booking'
import type { ContainerSizeId } from '@/types/container'
import type { ApiFailure } from '@/types/integration'

export type BookingResult = BookingAccepted | Pick<ApiFailure, 'code' | 'message'> & { ok: false }

/**
 * Website request → CRM enquiry intake (POST /api/public/enquiry).
 * The intake has no fields for movement type, weight, time window or
 * references, so they travel in `cargoDetails` as labelled lines.
 */
export function toCrmEnquiry(b: BookingRequest, requestId: string) {
  const size = containerById(b.size as ContainerSizeId)
  const r = routeCopy[b.movement]
  const lines = [
    `Movement: ${b.movement.toUpperCase()}`,
    `Cargo: ${b.cargo}`,
    `Approx. weight: ${b.weight} t`,
    `Containers: ${b.quantity} x ${size.label}`,
    `${r.address.label}: ${b[r.address.name]}`,
    `Customer role: ${b.role}`,
    b.time && `Preferred time: ${b.time}`,
    b.shipmentRef && `Shipment reference: ${b.shipmentRef}`,
    b.containerNumber && `Container number: ${b.containerNumber.toUpperCase()}`,
    b.instructions && `Instructions: ${b.instructions}`,
    `Source: TRANSLINK CARGO website (web request ${requestId.slice(0, 8)})`,
  ]
  return {
    companyName: b.company,
    customerName: b.contactName,
    customerPhone: b.mobile,
    customerEmail: b.email,
    pickupLocation: b.pickup,
    dropLocation: b.delivery,
    ...(b.role === 'Importer' ? { importer: b.company } : b.role === 'Exporter' ? { exporter: b.company } : {}),
    preferredDate: b.date,
    cargoDetails: lines.filter(Boolean).join('\n'),
    lots: [{ size: size.crmValue, qty: b.quantity }],
  }
}

/** Longest time a submission may stay open in the background (see `once`). */
const HARD_LIMIT = 45_000

export async function sendBooking(b: BookingRequest, requestId: string): Promise<BookingResult> {
  const c = crmConfig()
  if (c.mode === 'mock') return { ok: true, reference: `TEST-${requestId.slice(0, 6).toUpperCase()}`, test: true }
  if (c.mode === 'off') return { ok: false, code: 'NOT_CONFIGURED', message: 'Online booking is not connected yet. Your details were not sent.' }
  let res: Response
  try {
    res = await fetch(`${c.base}${c.bookingPath}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Idempotency-Key': requestId, ...(c.token ? { Authorization: `Bearer ${c.token}` } : {}) },
      body: JSON.stringify(toCrmEnquiry(b, requestId)),
      signal: AbortSignal.timeout(HARD_LIMIT),
      redirect: 'error',
      cache: 'no-store',
    })
  } catch (e) {
    const timeout = e instanceof Error && e.name === 'TimeoutError'
    console.error(`[booking] ${requestId.slice(0, 8)} ${timeout ? 'no answer from CRM' : 'CRM unreachable'}`)
    return timeout
      ? { ok: false, code: 'TIMEOUT', message: 'The booking system did not answer in time.' }
      : { ok: false, code: 'UPSTREAM', message: 'The booking system is not reachable right now. Nothing was submitted – please try again.' }
  }
  const data = (await res.json().catch(() => null)) as { ok?: unknown; bookingNo?: unknown } | null
  const ref = typeof data?.bookingNo === 'string' ? data.bookingNo.trim() : ''
  if (res.ok && data?.ok === true && /^[\w./ -]{3,40}$/.test(ref)) return { ok: true, reference: ref, test: false }
  console.error(`[booking] ${requestId.slice(0, 8)} CRM answered ${res.status}${res.ok ? ' without a reference' : ''}`)
  if (res.status === 429) return { ok: false, code: 'RATE_LIMITED', message: 'The booking system is busy. Please wait a minute and try again.' }
  if (res.status >= 400 && res.status < 500) return { ok: false, code: 'REJECTED', message: 'The booking system could not accept these details. Please review them and try again.' }
  return { ok: false, code: 'UPSTREAM', message: 'The booking system could not save your request. Please try again.' }
}

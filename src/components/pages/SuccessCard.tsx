'use client'
import { Check, Copy } from 'lucide-react'
import * as m from 'motion/react-m'
import Link from 'next/link'
import { useState, useSyncExternalStore } from 'react'
import { LAST_BOOKING } from '@/components/forms/BookingForm'
import { containerById, isContainerSize } from '@/config/containers'

interface Last {
  reference: string
  test: boolean
  movement: string
  size: string
  quantity: number
}
const sub = () => () => {}
const read = () => {
  try {
    return sessionStorage.getItem(LAST_BOOKING) ?? ''
  } catch {
    return ''
  }
}

/** Shows only a reference that the booking API returned in this browser tab. */
export function SuccessCard() {
  const raw = useSyncExternalStore(sub, read, () => null)
  const [copied, setCopied] = useState(false)
  if (raw === null) return <div className="min-h-[420px]" aria-busy="true" />
  let last: Last | null = null
  try {
    last = raw ? (JSON.parse(raw) as Last) : null
  } catch {}
  if (!last?.reference)
    return (
      <div className="mx-auto max-w-[640px] panel rounded-[28px] p-8 text-center sm:p-12">
        <h1 className="text-[clamp(1.7rem,1.2rem+1.8vw,2.6rem)]">No recent request in this tab</h1>
        <p className="lede mt-3 text-body">A reference appears here right after a booking request is accepted.</p>
        <Link href="/book" className="btn btn-bright mt-7">
          Start a booking request
        </Link>
      </div>
    )
  const size = isContainerSize(last.size) ? containerById(last.size).label : last.size
  return (
    <div className="mx-auto max-w-[760px] panel rounded-[28px] p-7 text-center text-ink sm:p-12">
      <m.span initial={{ scale: 0, rotate: -30 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 220, damping: 15, delay: 0.1 }} className="mx-auto grid size-20 place-items-center rounded-full bg-[linear-gradient(160deg,#19e5c4,#008779)] text-white shadow-[0_20px_40px_-16px_#00ad9f]">
        <Check size={40} strokeWidth={3} aria-hidden />
      </m.span>
      <h1 className="mt-6 text-[clamp(1.8rem,1.2rem+2.2vw,2.9rem)]">Booking Request Received</h1>
      <p className="mt-5 text-body">Your reference number:</p>
      <p data-testid="reference" className="mt-1 font-display text-[clamp(1.5rem,1.1rem+2vw,2.5rem)] font-extrabold tracking-[-0.01em] break-all text-teal-ink">
        {last.reference}
      </p>
      {last.test && <p className="mx-auto mt-2 w-fit rounded-full bg-[#14303a] px-4 py-1.5 text-sm font-semibold text-[#ffd08a]">Test reference – no request was sent</p>}
      <button
        type="button"
        className="btn btn-outline mt-4"
        onClick={() =>
          navigator.clipboard?.writeText(last.reference).then(
            () => setCopied(true),
            () => {},
          )
        }
      >
        <Copy size={17} aria-hidden /> <span aria-live="polite">{copied ? 'Copied' : 'Copy reference'}</span>
      </button>
      <p className="lede mt-6">Our operations team will review your request.</p>
      <p className="mt-2 text-body">
        {last.movement === 'import' ? 'Import' : 'Export'} · {last.quantity} × {size}. Vehicle assignment is confirmed separately.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/" className="btn btn-bright">
          Back to home
        </Link>
        <Link href="/book" className="btn btn-outline">
          Book another
        </Link>
      </div>
    </div>
  )
}

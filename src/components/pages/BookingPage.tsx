import Link from 'next/link'
import { BookingForm } from '@/components/forms/BookingForm'
import { World } from './World'
import type { LoadedMovement } from '@/types/booking'

export function BookingPage({ movement, title, text }: { movement: LoadedMovement; title: string; text: string }) {
  const other = movement === 'import' ? 'export' : 'import'
  return (
    <World kind="book">
      <section data-stage aria-labelledby="page-title" className="relative min-h-[calc(100svh-72px)] py-[clamp(28px,3.4vw,64px)]">
        <div aria-hidden className="shade-top" />
      <div className="wrap">
        <div className="mb-[clamp(20px,2.4vw,40px)] flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
          <div>
            <h1 id="page-title" className="on-scene text-[clamp(2rem,1.3rem+2.4vw,3.5rem)]">
              {title}
            </h1>
            <p className="lede on-scene mt-2 text-white/90">{text}</p>
          </div>
          <Link href={`/book/${other}`} className="link-line font-display font-bold text-teal-ink">
            Need {other} instead?
          </Link>
        </div>
        <BookingForm movement={movement} />
      </div>
      </section>
    </World>
  )
}

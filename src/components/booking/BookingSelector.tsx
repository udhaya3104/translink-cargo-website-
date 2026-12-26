'use client'
import Link from 'next/link'
import { movements, type Movement } from '@/content/movements'
import type { ContainerSizeId } from '@/types/container'
import { containerById } from '@/config/containers'
import { track } from '@/lib/analytics'
import { Modal } from '@/components/ui/Modal'
import { Go, Out } from '@/components/ui/icons'
import { useSiteConfig } from '@/components/layout/SiteConfig'

const hrefFor = (m: Movement, size?: ContainerSizeId) => (m.id !== 'empty' && size ? `${m.href}?size=${size}` : m.href)

function Option({ m, size, onPick }: { m: Movement; size?: ContainerSizeId; onPick?: () => void }) {
  const { loaded, emptyBooking } = useSiteConfig()
  const external = m.id === 'empty'
  const down = external && loaded && !emptyBooking
  const cls = 'day group relative flex min-h-[172px] flex-col justify-between overflow-hidden rounded-[20px] p-5 transition-[transform,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-[0_24px_44px_-22px_rgb(7_29_54/0.45)] md:min-h-[330px]'
  const body = (
    <>
      <img src={`${m.poster}-720.webp`} alt="" width={720} height={377} loading="lazy" className="absolute inset-0 size-full object-cover object-[100%_100%] transition-transform duration-500 group-hover:scale-[1.04] md:top-auto md:h-[62%]" />
      <span className="absolute inset-0 hidden md:block" style={{ background: `linear-gradient(${m.bg} 34%, transparent 58%)` }} />
      <span className="relative max-w-[56%] md:max-w-none">
        <strong className="block font-display text-[1.4rem] leading-tight font-extrabold tracking-[-0.03em]">{m.title}</strong>
        <span className="mt-1 block text-[0.95rem] leading-snug text-ink/80">{m.short}</span>
      </span>
      <span className="relative mt-4 inline-flex w-fit items-center gap-2 rounded-full bg-white/90 px-4 py-2.5 font-display text-[0.95rem] font-bold text-teal-ink">
        {down ? 'Portal link pending' : m.action} {external ? <Out /> : <Go />}
      </span>
    </>
  )
  const pick = () => {
    if (m.id === 'import') track('import_booking_click', { size })
    if (m.id === 'export') track('export_booking_click', { size })
    if (m.id === 'empty') track('empty_booking_redirect')
    onPick?.()
  }
  return external ? (
    <a href={m.href} target={down ? undefined : '_blank'} rel="noopener" onClick={pick} className={cls} style={{ background: m.bg }}>
      {body}
      <span className="sr-only">{down ? '' : '(opens the external booking portal in a new tab)'}</span>
    </a>
  ) : (
    <Link href={hrefFor(m, size)} onClick={pick} className={cls} style={{ background: m.bg }}>
      {body}
    </Link>
  )
}

/** The one place a movement type is chosen – used by the dialog and by /book. */
export function BookingSelector({ size, onPick }: { size?: ContainerSizeId; onPick?: () => void }) {
  return (
    <div>
      <div className="grid gap-4 md:grid-cols-3">
        {movements.map((m) => (
          <Option key={m.id} m={m} size={size} onPick={onPick} />
        ))}
      </div>
      <p className="mt-5 text-sm text-body">
        {size && (
          <>
            <strong className="text-ink">{containerById(size).label}</strong> will be carried into your import or export request.{' '}
          </>
        )}
        Empty Container bookings are completed on a separate external portal.
      </p>
    </div>
  )
}

export function BookingSelectorDialog({ open, onClose, size }: { open: boolean; onClose: () => void; size?: ContainerSizeId }) {
  return (
    <Modal open={open} onClose={onClose} labelledBy="booking-selector-title">
      <div className="p-6 sm:p-9">
        <h2 id="booking-selector-title" className="pr-12 text-[clamp(1.6rem,1.2rem+1.8vw,2.4rem)]">
          What would you like to book?
        </h2>
        <p className="mt-2 mb-6 text-body">Choose a movement type to continue.</p>
        <BookingSelector size={size} onPick={onClose} />
      </div>
    </Modal>
  )
}

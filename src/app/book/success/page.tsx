import { SuccessCard } from '@/components/pages/SuccessCard'
import { World } from '@/components/pages/World'
import { pageMeta } from '@/lib/seo'

export const metadata = pageMeta('/book/success', 'Booking Request Received', 'Your container transport request reference.', { robots: { index: false, follow: false } })

export default function Page() {
  return (
    <World kind="book">
      <section data-stage className="relative grid min-h-[calc(100svh-72px)] items-center py-[clamp(40px,6vw,110px)]">
      <div className="wrap">
        <SuccessCard />
      </div>
      </section>
    </World>
  )
}

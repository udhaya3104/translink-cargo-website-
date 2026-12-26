import { Suspense } from 'react'
import { BookSelector } from '@/components/pages/BookSelector'
import { World } from '@/components/pages/World'
import { pageMeta } from '@/lib/seo'

export const metadata = pageMeta('/book', 'Book Container Transport', 'Choose import, export or empty container transport to start your booking request.')

export default function Page() {
  return (
    <World kind="book">
      <section data-stage aria-labelledby="page-title" className="relative flex min-h-[calc(100svh-72px)] flex-col justify-center py-[clamp(40px,5vw,96px)]">
        <div aria-hidden className="shade-top" />
      <div className="wrap">
        <h1 id="page-title" className="on-scene text-[clamp(2.1rem,1.3rem+2.8vw,4rem)]">
          What would you like to <span className="text-turquoise">book?</span>
        </h1>
        <p className="lede on-scene mt-3 mb-8 text-white/90">Choose a movement type to continue.</p>
        <Suspense fallback={<div className="min-h-[360px]" />}>
          <BookSelector />
        </Suspense>
      </div>
      </section>
    </World>
  )
}

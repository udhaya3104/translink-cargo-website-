import Link from 'next/link'
import { ScenePlate } from '@/components/plate/ScenePlate'

export const metadata = { title: 'Page not found', robots: { index: false } }

export default function NotFound() {
  return (
    <section className="on-dark relative isolate grid min-h-[70svh] items-center overflow-hidden bg-night text-white">
      <div className="absolute inset-0 -z-10">
        <ScenePlate scene="banner" sizes="100vw" pos={[60, 60]} alt="" />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgb(3_19_38/0.88),rgb(3_19_38/0.35)_70%)]" />
      </div>
      <div className="wrap py-16">
        <h1 className="max-w-[12em] text-[clamp(2.3rem,1.4rem+3.6vw,4.8rem)]">This road does not lead anywhere</h1>
        <p className="lede mt-4 max-w-[30em] text-white/88">The page may have moved, or the address has a typo.</p>
        <div className="mt-7 flex flex-wrap gap-3">
          <Link href="/" className="btn btn-bright">
            Back to home
          </Link>
          <Link href="/book" className="btn btn-ghost">
            Book Container
          </Link>
        </div>
      </div>
    </section>
  )
}

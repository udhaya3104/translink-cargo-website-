'use client'
import Link from 'next/link'
import { useCallback } from 'react'
import { BookButton } from '@/components/booking/BookButton'
import { Plate } from '@/components/plate/Plate'
import { heroPlate } from '@/components/plate/scenes'
import { DownloadIcon, Out, RouteIcon, TruckIcon } from '@/components/ui/icons'
import { loadGsap } from '@/lib/animation/gsap'
import type { PlateEngine } from '@/lib/plate/engine'

export function HeroSection() {
  // The still and the live scene share the same first frame; the drive then
  // builds up: wheels, road, lamps and light trails.
  const onReady = useCallback((e: PlateEngine) => {
    const s = e.state
    s.drive = 0
    for (const g of Object.values(s.glows)) g.scale = 0.2
    for (const t of Object.values(s.trails)) t.alpha = 0
    let kill = () => {}
    loadGsap().then(({ gsap }) => {
      const tl = gsap
        .timeline()
        .to(s, { drive: 1, duration: 2.6, ease: 'power2.inOut' }, 0)
        .to(Object.values(s.glows), { scale: 1, duration: 1.4, stagger: 0.12, ease: 'power3.out' }, 0.2)
        .to(Object.values(s.trails), { alpha: 1, duration: 1.8, stagger: 0.25 }, 0.5)
      kill = () => tl.kill()
    })
    return () => kill()
  }, [])

  return (
    <section aria-labelledby="hero-title" className="on-dark relative isolate flex flex-col overflow-hidden bg-night text-white max-lg:min-h-[min(780px,calc(100svh-var(--header)))] lg:h-[clamp(540px,36.65vw,780px)] lg:justify-center">
      <div className="absolute inset-x-0 bottom-0 -z-10 h-[clamp(290px,47%,430px)] max-lg:[mask-image:linear-gradient(180deg,transparent,#000_34%)] lg:inset-0 lg:h-auto">
        <div className="a-settle absolute inset-0">
          <Plate def={heroPlate} priority sizes="(min-width: 1024px) 100vw, 140vw" alt="White container truck with a teal TRANSLINK CARGO container driving past an illuminated port at dusk" pos={[50, 50]} posMobile={[83, 50]} onReady={onReady} />
        </div>
        <div className="pointer-events-none absolute inset-0 lg:bg-[linear-gradient(90deg,rgb(3_19_38/0.62),rgb(3_19_38/0.2)_36%,transparent_52%)]" />
      </div>
      <div className="wrap max-lg:pt-9 max-lg:pb-[clamp(300px,48%,440px)]">
        <div className="lg:max-w-[46%]">
          <p className="eyebrow a-rise flex items-center gap-4 text-mint [animation-delay:120ms]">
            <RouteIcon className="h-auto w-[50px] lg:w-[58px]" />
            Container Logistics
          </p>
          <h1 id="hero-title" className="mt-4 text-[clamp(2.45rem,1.1rem+5.1vw,3.6rem)] leading-[1.02] [-webkit-text-stroke:0.012em_currentColor] lg:text-[clamp(3rem,4.3vw,5rem)]">
            <span className="a-line">
              <span className="[animation-delay:200ms]">Book Container</span>
            </span>
            <span className="a-line">
              <span className="whitespace-nowrap [animation-delay:320ms]">
                Transport. <span className="a-rise inline-block text-turquoise [animation-delay:760ms]">Simply.</span>
              </span>
            </span>
          </h1>
          <p className="a-rise mt-3 max-w-[22.5em] text-[clamp(1.05rem,1.52vw,1.5rem)] leading-[1.3] text-white/92 [animation-delay:620ms] lg:mt-4">
            Request import, export or empty container transport in one place.
          </p>
          <div className="a-rise mt-6 flex flex-wrap gap-3 [animation-delay:780ms] sm:gap-4 lg:mt-[2.2vw]">
            <BookButton source="hero" className="lg:!min-h-[56px] lg:!text-[1.2rem]" />
            <a href="#apps" className="btn btn-ghost lg:!min-h-[56px] lg:!text-[1.2rem]">
              <DownloadIcon /> Download App
            </a>
          </div>
          <Link href="/transporters" className="a-rise mt-3 inline-flex min-h-11 items-center gap-3 text-[1.06rem] [animation-delay:900ms] lg:mt-4 lg:text-[1.18rem]">
            <TruckIcon />
            <span className="link-line !min-h-8">
              For drivers &amp; transporters <Out />
            </span>
          </Link>
        </div>
      </div>
    </section>
  )
}

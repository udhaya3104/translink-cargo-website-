'use client'
import dynamic from 'next/dynamic'
import { useCallback, useRef, useState } from 'react'
import { Plate } from '@/components/plate/Plate'
import { coveragePlate } from '@/components/plate/scenes'
import { Go } from '@/components/ui/icons'
import { Reveal } from '@/components/ui/Reveal'
import { track } from '@/lib/analytics'
import { loadGsap } from '@/lib/animation/gsap'
import type { PlateEngine } from '@/lib/plate/engine'

const RouteDialog = dynamic(() => import('@/components/forms/RouteEnquiryDialog'), { ssr: false })

export function ServiceCoverage() {
  const root = useRef<HTMLElement>(null)
  const [dlg, setDlg] = useState({ used: false, open: false })

  const onReady = useCallback((e: PlateEngine) => {
    const el = root.current
    if (!el || el.getBoundingClientRect().top < window.innerHeight * 0.5) return
    const { sprites: s, trails: r, glows: g } = e.state
    let dead = false
    let undo = () => {}
    s.pin1.alpha = 0
    s.pin1.y = -60
    s.pin2.alpha = 0
    s.pin2.y = -40
    s.truck.x = 92
    s.truck.y = -30
    s.truck.scale = 0.94
    r.route.reveal = 0
    g.ring1.scale = g.ring2.scale = 0.01
    loadGsap().then(({ gsap }) => {
      if (dead) return
      const wheel = { x: 92 }
      const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 68%', end: 'top -4%', scrub: 0.9 }, defaults: { ease: 'power2.out' } })
      tl.to(s.pin2, { alpha: 1, y: 0, duration: 0.6 }, 0)
        .to(g.ring2, { scale: 1, duration: 0.5 }, 0.3)
        .to(r.route, { reveal: 1, duration: 3, ease: 'none' }, 0.4)
        .to(s.truck, { x: 0, y: 0, scale: 1, duration: 2.6, ease: 'power1.inOut' }, 0.7)
        .to(wheel, { x: 0, duration: 2.6, ease: 'power1.inOut', onUpdate: () => void (s.truck.wheel = (92 - wheel.x) / 10) }, 0.7)
        .to(g.ring1, { scale: 1, duration: 0.5 }, 3.1)
        .to(s.pin1, { alpha: 1, y: 0, duration: 0.7 }, 3)
      undo = () => {
        tl.scrollTrigger?.kill()
        tl.kill()
      }
    })
    return () => {
      dead = true
      undo()
    }
  }, [])

  return (
    <section id="coverage" ref={root} aria-labelledby="coverage-title" className="relative isolate overflow-hidden bg-[#06223a]">
      <div className="absolute inset-x-0 bottom-0 -z-10 h-[clamp(320px,96vw,560px)] max-lg:[mask-image:linear-gradient(180deg,transparent,#000_34%)] lg:inset-0 lg:h-auto">
        <Plate def={coveragePlate} sizes="(min-width:1024px) 100vw, 180vw" pos={[100, 50]} posMobile={[88, 60]} alt="Illustrated coastal route linking a port, a container terminal and a warehouse, with a TRANSLINK CARGO truck on the road" onReady={onReady} />
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,#14527c,#4197bd_55%,#62bcd3)] mix-blend-multiply" />
        <div className="pointer-events-none absolute inset-0 lg:bg-[radial-gradient(46%_60%_at_74%_56%,rgb(25_229_196/.16),transparent),linear-gradient(90deg,rgb(4_24_43/.9)_10%,rgb(4_24_43/.5)_34%,transparent_56%)]" />
      </div>
      <div className="wrap flex flex-col justify-center max-lg:pt-14 max-lg:pb-[clamp(320px,94vw,560px)] lg:h-[max(600px,min(56.28vw,900px))]">
        <Reveal className="lg:max-w-[41%]">
          <p className="font-display text-[clamp(1rem,1.6vw,1.75rem)] font-extrabold tracking-[0.03em] text-teal-ink uppercase">Service coverage</p>
          <h2 id="coverage-title" className="mt-3 text-[clamp(2.1rem,1.1rem+3.4vw,4.5rem)] leading-[1.12]">
            Where do you need to move cargo?
          </h2>
          <p className="mt-[clamp(14px,1.7vw,28px)] max-w-[21em] text-[clamp(1.08rem,0.75rem+1.1vw,2rem)] leading-[1.24] text-white/92">Share your pickup and delivery locations so our team can confirm route availability.</p>
          <button
            type="button"
            className="btn btn-bright mt-[clamp(20px,2.7vw,46px)] lg:!min-h-[clamp(54px,5vw,84px)] lg:!px-[2.3vw] lg:!text-[clamp(1.1rem,2.05vw,2.2rem)]"
            aria-haspopup="dialog"
            onClick={() => {
              setDlg({ used: true, open: true })
              track('route_enquiry_start', { source: 'coverage' })
            }}
          >
            Check My Route <Go />
          </button>
          <p className="mt-4 text-sm text-body">Illustrative route. Coverage is confirmed for each enquiry.</p>
        </Reveal>
      </div>
      {dlg.used && <RouteDialog open={dlg.open} onClose={() => setDlg((d) => ({ ...d, open: false }))} />}
    </section>
  )
}

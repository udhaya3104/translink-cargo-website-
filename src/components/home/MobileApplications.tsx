'use client'
import dynamic from 'next/dynamic'
import { useRef } from 'react'
import { Plate } from '@/components/plate/Plate'
import { appsPlate } from '@/components/plate/scenes'
import { SceneFallback } from '@/components/three/SceneFallback'
import { Reveal } from '@/components/ui/Reveal'
import { useInView } from '@/hooks/useInView'
import { useReducedMotion } from '@/hooks/useMotionPrefs'
import { getCapability } from '@/lib/utilities/capability'
import { AppLinks } from './AppLinks'

const Scene = dynamic(() => import('@/components/three/PhonesScene'), { ssr: false })

function Copy({ id, title, text, app, dir }: { id: string; title: string; text: string; app: 'customer' | 'driver'; dir: 'left' | 'right' }) {
  return (
    <Reveal dir={dir} delay={0.25} className="border-l-[clamp(6px,0.62vw,10px)] border-turquoise pl-[clamp(16px,1.6vw,28px)]">
      <h3 id={id} className="text-[clamp(1.75rem,1rem+1.75vw,2.9rem)] leading-[1.06] lg:whitespace-nowrap">
        {title}
      </h3>
      <p className="mt-[clamp(8px,0.8vw,14px)] mb-[clamp(16px,1.9vw,32px)] max-w-[13.5em] text-[clamp(1.1rem,0.8rem+1.05vw,1.95rem)] leading-[1.24] text-white/92">{text}</p>
      <AppLinks app={app} />
    </Reveal>
  )
}

export function MobileApplications() {
  const box = useRef<HTMLDivElement>(null)
  const { near, visible, seen } = useInView(box, '70% 0px')
  const can3d = near && getCapability().webgl
  const reduced = useReducedMotion()

  return (
    <section id="apps" aria-labelledby="apps-title" className="on-dark relative isolate overflow-hidden bg-midnight text-white">
      <Plate def={appsPlate} className="-z-10" sizes="(min-width:1024px) 100vw, 220vw" pos={[50, 60]} posMobile={[92, 100]} alt="" />
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgb(3_19_38/0.55),rgb(3_19_38/0.35)_45%,rgb(3_19_38/0.78)_66%)] lg:bg-none" />
      <div className="wrap max-w-[1720px] pt-[clamp(48px,4.4vw,84px)] pb-[clamp(44px,3vw,56px)] lg:h-[max(660px,min(56.28vw,960px))]">
        <Reveal className="text-center">
          <h2 id="apps-title" className="text-[clamp(2rem,1rem+3.6vw,4.5rem)]">
            Two apps. <span className="text-turquoise max-sm:block">One transport network.</span>
          </h2>
        </Reveal>
        <div className="grid items-center gap-8 max-lg:mt-6 lg:h-[calc(100%-clamp(56px,5vw,90px))] lg:grid-cols-[1fr_minmax(0,2.25fr)_1fr] lg:gap-2">
          <div className="max-lg:order-2 max-lg:grid max-lg:gap-9 sm:max-lg:grid-cols-2 lg:contents">
            <div className="lg:order-1">
              <Copy id="home-customer-app" dir="left" app="customer" title="Customer App" text="Request container transport." />
            </div>
            <div className="lg:order-3">
              <Copy id="home-driver-app" dir="right" app="driver" title="Driver App" text="Register for eligible job opportunities." />
            </div>
          </div>
          <div ref={box} className="relative -mx-[var(--gutter)] h-[clamp(360px,104vw,560px)] touch-pan-y lg:order-2 lg:mx-0 lg:h-full" role="img" aria-label="Two smartphones: the TRANSLINK CARGO Customer App for booking containers and the Driver App for registration">
            {can3d && !reduced ? <Scene active={visible} show={seen} /> : <SceneFallback kind="phones" />}
          </div>
        </div>
      </div>
    </section>
  )
}

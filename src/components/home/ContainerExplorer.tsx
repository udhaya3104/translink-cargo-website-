'use client'
import { ArrowLeft, ArrowRight, DoorOpen, Hand, RotateCcw } from 'lucide-react'
import * as m from 'motion/react-m'
import { AnimatePresence } from 'motion/react'
import dynamic from 'next/dynamic'
import { useEffect, useMemo, useRef, useState } from 'react'
import { BookButton } from '@/components/booking/BookButton'
import { useSiteConfig } from '@/components/layout/SiteConfig'
import { Reveal } from '@/components/ui/Reveal'
import { containerOptions, defaultContainer } from '@/config/containers'
import { useInView } from '@/hooks/useInView'
import { useReducedMotion } from '@/hooks/useMotionPrefs'
import { track } from '@/lib/analytics'
import { getCapability } from '@/lib/utilities/capability'
import type { ContainerSizeId } from '@/types/container'
import { SceneFallback } from '@/components/three/SceneFallback'
import type { ViewerControl } from '@/components/three/ContainerScene'

const Scene = dynamic(() => import('@/components/three/ContainerScene'), { ssr: false })
const HOME_YAW = -1.0

export function ContainerExplorer() {
  const { containerSizes } = useSiteConfig()
  const options = useMemo(() => (containerSizes ? containerOptions.filter((o) => containerSizes.includes(o.id)) : containerOptions), [containerSizes])
  const [picked, setId] = useState<ContainerSizeId>(defaultContainer)
  const option = options.find((o) => o.id === picked) ?? options[0] ?? containerOptions[2]
  const [doors, setDoors] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const { near, visible } = useInView(box, '70% 0px')
  const reduced = useReducedMotion()
  const can3d = near && getCapability().webgl
  const control = useRef<ViewerControl>({ yaw: HOME_YAW, pitch: 0, doors: 0, touched: false })
  const drag = useRef<{ x: number; y: number } | null>(null)

  useEffect(() => {
    if (reduced) control.current.touched = true
  }, [reduced])

  const turn = (d: number) => {
    control.current.touched = true
    control.current.yaw += d
  }
  const toggleDoors = () => {
    const v = !doors
    setDoors(v)
    control.current.doors = v ? 0.92 : 0
    if (v) {
      control.current.touched = true
      control.current.yaw = -1.12
    }
  }
  const reset = () => {
    Object.assign(control.current, { yaw: HOME_YAW, pitch: 0, doors: 0, touched: reduced })
    setDoors(false)
  }
  const pick = (id: ContainerSizeId) => {
    setId(id)
    track('container_type_select', { size: id })
  }
  const ctl = 'grid size-11 place-items-center rounded-full border border-white/25 bg-night/60 text-white transition-colors hover:border-turquoise hover:text-turquoise'

  return (
    <section id="containers" aria-labelledby="containers-title" className="on-dark relative isolate overflow-hidden bg-night text-white">
      <img src="/art/stage-1920.webp" srcSet="/art/stage-960.webp 960w, /art/stage-1920.webp 1920w" sizes="100vw" alt="" width={1920} height={1080} loading="lazy" className="absolute inset-0 -z-10 size-full object-cover" />
      <div className="wrap max-w-[1640px] pt-[clamp(44px,3vw,54px)] pb-[clamp(40px,3vw,56px)] lg:h-[max(640px,min(52.5vw,880px))]">
        <Reveal className="text-center">
          <h2 id="containers-title" className="text-[clamp(2rem,1.1rem+3.4vw,4.3rem)]">
            Explore container types
          </h2>
          <div role="group" aria-label="Container type" className="mt-[clamp(18px,1.7vw,30px)] flex flex-wrap justify-center gap-[clamp(8px,1.2vw,22px)]">
            {options.map((o) => {
              const on = o.id === option.id
              return (
                <button key={o.id} type="button" aria-pressed={on} onClick={() => pick(o.id)} className={`min-h-[clamp(46px,3.8vw,66px)] rounded-full border-[1.5px] px-[clamp(18px,2.9vw,52px)] font-display lg:min-w-[13.4vw] text-[clamp(1rem,1.75vw,1.9rem)] font-bold tracking-[-0.02em] transition-[background-color,border-color,box-shadow] duration-300 ${on ? 'border-white bg-[#00877b] shadow-[0_0_44px_-10px_#19e5c4]' : 'border-white/85 bg-night/30 hover:bg-white/10'}`}>
                  {o.label}
                </button>
              )
            })}
          </div>
        </Reveal>

        <div className="mt-2 grid items-center lg:mt-0 lg:grid-cols-[2.15fr_1fr] lg:gap-3">
          <div
            ref={box}
            className={`relative -mx-[var(--gutter)] h-[clamp(300px,82vw,460px)] touch-pan-y select-none lg:mr-0 lg:h-[clamp(400px,36.6vw,620px)] ${can3d ? 'cursor-grab active:cursor-grabbing' : ''}`}
            role="img"
            aria-label={`3D model of a ${option.label} TRANSLINK CARGO container${doors ? ' with its doors open' : ''}`}
            onPointerDown={(e) => {
              drag.current = { x: e.clientX, y: e.clientY }
              e.currentTarget.setPointerCapture(e.pointerId)
            }}
            onPointerMove={(e) => {
              if (!drag.current) return
              const c = control.current
              c.touched = true
              c.yaw += (e.clientX - drag.current.x) * 0.0085
              if (e.pointerType === 'mouse') c.pitch = Math.max(-0.09, Math.min(0.55, c.pitch + (e.clientY - drag.current.y) * 0.004))
              drag.current = { x: e.clientX, y: e.clientY }
            }}
            onPointerUp={() => (drag.current = null)}
            onPointerCancel={() => (drag.current = null)}
          >
            <svg viewBox="0 0 1120 640" aria-hidden className="pointer-events-none absolute inset-0 size-full max-lg:hidden">
              <g fill="none" stroke="#22e6da" strokeWidth="6" strokeLinecap="round" className="[filter:drop-shadow(0_0_9px_#19e5c4)]">
                <path d="M190 498C130 508 96 524 100 542 110 568 270 588 432 594" />
                <path d="M1066 512C1104 520 1118 534 1104 550 1072 582 860 604 700 607" strokeOpacity=".9" />
                <path d="m428 582 26 13-27 12Z" fill="#22e6da" />
              </g>
            </svg>
            <div className="absolute inset-0 [mask-image:linear-gradient(90deg,transparent,#000_5%,#000_95%,transparent),linear-gradient(#000_84%,transparent)] [mask-composite:intersect]">
              {can3d ? <Scene option={option} control={control} active={visible} /> : <SceneFallback kind="container" />}
            </div>
          </div>
          <div className="relative z-10 max-lg:text-center">
            <AnimatePresence mode="wait" initial={false}>
              <m.div key={option.id} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }} aria-live="polite">
                <h3 className="text-[clamp(1.8rem,1rem+2.5vw,4.2rem)] lg:whitespace-nowrap">{option.label}</h3>
                <span className="mt-[clamp(12px,1.2vw,22px)] block h-[clamp(6px,0.6vw,10px)] w-[clamp(72px,7vw,120px)] rounded-full bg-amber max-lg:mx-auto" aria-hidden />
                <p className="mt-[clamp(14px,1.5vw,28px)] text-[clamp(1.15rem,0.8rem+1.35vw,2.3rem)] leading-[1.18] text-balance">{option.description}</p>
              </m.div>
            </AnimatePresence>
            <p className="mt-[clamp(12px,1.3vw,24px)] text-[clamp(1rem,0.8rem+0.65vw,1.55rem)] text-white/88">Confirm availability for your route.</p>
            <BookButton variant="teal" source="containers" size={option.id} className="mt-[clamp(18px,1.9vw,34px)] !bg-[linear-gradient(180deg,#00998b,#007c71)] lg:!min-h-[clamp(54px,5vw,88px)] lg:!px-[2.8vw] lg:!text-[clamp(1.1rem,2.05vw,2.2rem)]" />
          </div>
        </div>

        {can3d && (
          <div className="relative z-10 mt-3 flex items-center justify-center gap-3 lg:-mt-14 lg:w-[66%]">
            <button type="button" className={ctl} aria-label="Rotate left" onClick={() => turn(-0.4)}>
              <ArrowLeft size={19} aria-hidden />
            </button>
            <span className="grid justify-items-center px-1 font-display text-[1.02rem] font-bold max-[420px]:text-[0.9rem]">
              <Hand size={24} aria-hidden />
              Drag to rotate
            </span>
            <button type="button" className={ctl} aria-label="Rotate right" onClick={() => turn(0.4)}>
              <ArrowRight size={19} aria-hidden />
            </button>
            <span className="mx-1 h-7 w-px bg-white/25" aria-hidden />
            <button type="button" className={`${ctl} ${doors ? 'border-turquoise text-turquoise' : ''}`} aria-label={doors ? 'Close the doors' : 'Open the doors'} aria-pressed={doors} onClick={toggleDoors}>
              <DoorOpen size={19} aria-hidden />
            </button>
            <button type="button" className={ctl} aria-label="Reset view" onClick={reset}>
              <RotateCcw size={18} aria-hidden />
            </button>
          </div>
        )}
      </div>
    </section>
  )
}

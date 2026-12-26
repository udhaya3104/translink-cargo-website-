'use client'
import dynamic from 'next/dynamic'
import { useEffect, useRef, useState } from 'react'
import { Reveal } from '@/components/ui/Reveal'
import { steps } from '@/content/steps'
import { useInView } from '@/hooks/useInView'
import { useReducedMotion } from '@/hooks/useMotionPrefs'
import { getSceneCapability, markScenesSlow } from '@/lib/utilities/capability'

const Scene = dynamic(() => import('@/components/three/JourneyScene'), { ssr: false })

/**
 * One continuous 3D shot, driven by scroll: the request leaves the phone as a
 * hologram, turns into a real container at the review gate, is loaded on to a
 * truck and arrives at the warehouse. Without WebGL the same four moments are
 * shown as stills; with reduced motion the steps become a plain list.
 */
export function HowItWorks({ heading = 'h2' }: { heading?: 'h1' | 'h2' }) {
  const H = heading
  const run = useRef<HTMLDivElement>(null)
  const shot = useRef<HTMLDivElement>(null)
  const progress = useRef(0)
  const [step, setStep] = useState(0)
  const [live, setLive] = useState(false)
  const [, setSlow] = useState(false)
  const reduced = useReducedMotion()
  const { near, visible } = useInView(run, '90% 0px')
  const cap = near && !reduced ? getSceneCapability() : null

  useEffect(() => {
    if (reduced) return
    const on = () => {
      const el = run.current
      const box = shot.current
      if (!el || !box) return
      const v = Math.min(1, Math.max(0, (72 - el.getBoundingClientRect().top) / Math.max(1, el.offsetHeight - box.offsetHeight)))
      progress.current = v
      box.style.setProperty('--p', v.toFixed(4))
      setStep(Math.min(3, Math.floor(v * 4)))
    }
    on()
    window.addEventListener('scroll', on, { passive: true })
    window.addEventListener('resize', on)
    return () => {
      window.removeEventListener('scroll', on)
      window.removeEventListener('resize', on)
    }
  }, [reduced])

  const jump = (i: number) => {
    const el = run.current
    const box = shot.current
    if (!el || !box) return
    const y = el.getBoundingClientRect().top + window.scrollY - 72
    window.scrollTo({ top: y + (el.offsetHeight - box.offsetHeight) * (i / 4 + [0.03, 0.15, 0.15, 0.249][i]) })
  }

  const title = (
    <>
      <H className="text-[clamp(2rem,1.2rem+2.6vw,3.9rem)] leading-[1.06]">
        How <span className="text-turquoise">TRANSLINK CARGO</span> Works
      </H>
      <p className="mt-2 text-[clamp(1.02rem,0.9rem+0.6vw,1.5rem)] text-white/88">From booking request to container delivery.</p>
    </>
  )

  return (
    <section id="how-it-works" aria-label="How TRANSLINK CARGO works" className="on-dark relative bg-midnight text-white">
      <div ref={run} className="relative h-[430svh] motion-reduce:hidden">
        <div ref={shot} className="sticky top-[72px] h-[calc(100svh-72px)] min-h-[480px] overflow-hidden [--p:0]">
          {steps.map((s, i) =>
            i === 0 || (cap && !cap.webgl) ? (
              <picture key={s.n}>
                <source media="(max-width: 1023px)" srcSet={`/art/journey-m-${i + 1}.webp`} />
                <img src={`/art/journey-${i + 1}.webp`} alt="" width={1600} height={840} loading="lazy" className="absolute inset-0 size-full object-cover transition-opacity duration-700" style={{ opacity: (cap && !cap.webgl ? step : 0) === i && !live ? 1 : 0 }} />
              </picture>
            ) : null,
          )}
          {cap?.webgl && (
            <div aria-hidden className={`absolute inset-0 transition-opacity duration-700 ${live ? 'opacity-100' : 'opacity-0'}`}>
              <Scene active={visible} progress={progress} tier={cap.tier > 1 ? 2 : 1} onLive={() => setLive(true)} onSlow={() => (markScenesSlow(), setSlow(true), setLive(false))} />
            </div>
          )}
          <div aria-hidden className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgb(3_19_38/.78),transparent_30%,transparent_58%,rgb(3_19_38/.92))] lg:bg-[linear-gradient(180deg,rgb(3_19_38/.62),transparent_26%,transparent_60%,rgb(3_19_38/.9)),linear-gradient(90deg,rgb(3_19_38/.72),transparent_44%)]" />

          <div className="pointer-events-none wrap absolute inset-x-0 top-0 pt-[clamp(20px,4.4svh,52px)] max-lg:text-center">{title}</div>

          <div className="wrap absolute inset-x-0 bottom-0 pb-[clamp(16px,3.6svh,40px)]">
            <ol className="relative h-[clamp(148px,24svh,190px)] lg:h-[clamp(170px,30svh,264px)]">
              {steps.map((s, i) => (
                <li key={s.n} className={`absolute inset-x-0 bottom-0 transition-[opacity,transform] duration-500 ease-out-soft max-lg:text-center lg:max-w-[560px] ${i === step ? 'opacity-100 delay-150' : i < step ? '-translate-y-6 opacity-0' : 'translate-y-6 opacity-0'}`}>
                  <span aria-hidden className="block font-display text-[clamp(3.2rem,2rem+5vw,7.4rem)] leading-[0.86] font-extrabold tracking-[-0.06em] text-transparent [-webkit-text-stroke:1.5px_#19e5c4] max-lg:hidden">
                    {s.n}
                  </span>
                  <h3 className="text-[clamp(1.7rem,1.2rem+1.9vw,3.1rem)] lg:mt-3">
                    <span className="text-turquoise lg:hidden">{s.n} </span>
                    {s.title}
                  </h3>
                  <p className="mt-2 text-[clamp(1.05rem,0.95rem+0.55vw,1.5rem)] leading-snug text-[#cdeef2] max-lg:mx-auto max-lg:max-w-[22em]">{s.text}</p>
                </li>
              ))}
            </ol>
            <div className="relative mt-[clamp(14px,2.6svh,28px)]">
              <span aria-hidden className="absolute top-[21px] right-[12.5%] left-[12.5%] h-[3px] overflow-hidden rounded-full bg-white/18">
                <span className="block h-full origin-left rounded-full bg-[linear-gradient(90deg,#19e5c4_70%,#ffad32)]" style={{ transform: 'scaleX(calc(var(--p) * 1.08))' }} />
              </span>
              <ul className="relative grid grid-cols-4">
                {steps.map((s, i) => (
                  <li key={s.n} className="text-center">
                    <button type="button" aria-current={i === step ? 'step' : undefined} aria-label={`Go to step ${i + 1}: ${s.title}`} onClick={() => jump(i)} className="group/n inline-flex min-h-11 flex-col items-center">
                      <span className={`grid size-11 place-items-center rounded-full border-2 font-display text-[1.02rem] font-extrabold transition-[background-color,color,box-shadow,transform] duration-500 ${i <= step ? 'border-turquoise bg-turquoise text-midnight' : 'border-white/45 bg-night text-white group-hover/n:border-turquoise'} ${i === step ? 'scale-110 shadow-[0_0_34px_-2px_#19e5c4]' : ''}`}>{s.n}</span>
                      <span className={`mt-2 font-display text-[1rem] font-bold max-lg:hidden ${i === step ? 'text-white' : 'text-white/70'}`}>{s.title}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Reduced motion: the same steps as a plain list */}
      <div className="wrap hidden py-16 motion-reduce:block">
        <Reveal className="text-center">{title}</Reveal>
        <ol className="mt-10 grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
          {steps.map((s) => (
            <Reveal as="li" key={s.n} amount={0.2} className="overflow-hidden rounded-[22px] border border-white/12 bg-white/[0.05]">
              <img src={s.image} alt={s.alt} width={760} height={940} loading="lazy" className="aspect-[5/4.6] w-full object-cover" />
              <div className="p-6">
                <span className="font-display text-[1.05rem] font-extrabold text-turquoise">{s.n}</span>
                <h3 className="mt-1 text-[1.5rem]">{s.title}</h3>
                <p className="mt-2 text-[1.03rem] leading-snug text-[#bfe6ee]">{s.text}</p>
              </div>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  )
}

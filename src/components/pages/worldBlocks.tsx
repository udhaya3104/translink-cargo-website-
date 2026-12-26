import type { ReactNode } from 'react'
import { Reveal } from '@/components/ui/Reveal'
import { Tilt } from '@/components/ui/Tilt'

/** Dark glass used on top of the 3D background. */
export const glass = 'panel rounded-[clamp(22px,1.8vw,30px)]'

export function WorldHero({ eyebrow, title, text, children }: { eyebrow: string; title: ReactNode; text: string; children?: ReactNode }) {
  return (
    <section data-stage aria-labelledby="page-title" className="relative flex min-h-[max(560px,calc(100svh-72px))] lg:items-center">
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-[1] bg-[linear-gradient(180deg,rgb(3_19_38/.86),rgb(3_19_38/.6)_38%,transparent_62%)] lg:bg-[linear-gradient(90deg,rgb(3_19_38/.86),rgb(3_19_38/.5)_36%,transparent_60%)]" />
      <div className="wrap pt-10 pb-[42svh] lg:py-16">
        <div className="lg:max-w-[47%]">
          <p className="eyebrow a-rise text-mint">{eyebrow}</p>
          <h1 id="page-title" className="a-rise mt-4 text-[clamp(2.4rem,1.3rem+4vw,5.4rem)] leading-[1.02] [animation-delay:120ms]">
            {title}
          </h1>
          <p className="lede a-rise mt-5 max-w-[34em] text-white/92 [animation-delay:260ms]">{text}</p>
          {children && <div className="a-rise mt-8 flex flex-wrap items-center gap-3 [animation-delay:380ms]">{children}</div>}
        </div>
      </div>
    </section>
  )
}

/**
 * One camera shot with a glass panel. On phones the panel sits at the bottom so
 * the scene stays visible above it; on wide screens it takes one side.
 * `flat` keeps it from tilting towards the pointer, for forms.
 */
export function WorldPanel({ id, title, intro, side = 'left', accent = '#19e5c4', wide = false, flat = false, children }: { id: string; title: ReactNode; intro?: string; side?: 'left' | 'right'; accent?: string; wide?: boolean; flat?: boolean; children?: ReactNode }) {
  return (
    <section id={id} data-stage aria-labelledby={`${id}-title`} className="flex items-end pt-[46svh] pb-[7svh] lg:min-h-[108svh] lg:items-center lg:py-[12svh]">
      <div className={`wrap flex ${side === 'right' ? 'lg:justify-end' : ''}`}>
        <Reveal dir={side === 'right' ? 'right' : 'left'} amount={0.15} className={`w-full ${wide ? 'lg:max-w-[min(760px,54%)]' : 'lg:max-w-[min(620px,46%)]'}`}>
          <Tilt max={flat ? 0 : 2.5}>
            <div className={`${glass} p-[clamp(22px,2.6vw,46px)]`}>
              <span aria-hidden className="block h-1.5 w-16 rounded-full" style={{ background: accent, boxShadow: `0 0 26px ${accent}` }} />
              <h2 id={`${id}-title`} className="h-section mt-5">
                {title}
              </h2>
              {intro && <p className="lede mt-3 text-white/88">{intro}</p>}
              {children && <div className="mt-6">{children}</div>}
            </div>
          </Tilt>
        </Reveal>
      </div>
    </section>
  )
}

/** Full-width shot: heading on top, open space for the scene, then the content row. */
export function WorldRow({ id, title, intro, children }: { id: string; title: ReactNode; intro?: string; children: ReactNode }) {
  return (
    <section id={id} data-stage aria-labelledby={`${id}-title`} className="flex flex-col justify-between py-[9svh] lg:min-h-[118svh]">
      <div className="wrap">
        <Reveal className="on-scene">
          <h2 id={`${id}-title`} className="h-section max-w-[18em]">
            {title}
          </h2>
          {intro && <p className="lede mt-3 max-w-[38em] text-white/92">{intro}</p>}
        </Reveal>
      </div>
      <div className="wrap pt-[24svh]">{children}</div>
    </section>
  )
}

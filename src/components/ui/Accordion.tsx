'use client'
import { useId, useState } from 'react'

/** Height animates with grid rows (0fr → 1fr), so answers are never clipped. */
export function Accordion({ items, first = 0 }: { items: readonly { q: string; a: string }[]; first?: number }) {
  const [open, set] = useState<number | null>(first)
  const id = useId()
  return (
    <div className="grid gap-3">
      {items.map((x, i) => {
        const on = open === i
        return (
          <div key={x.q} className={`rounded-[18px] border transition-colors duration-300 ${on ? 'border-turquoise/50 bg-[#0a3a4e]' : 'border-white/14 bg-[#062338] hover:border-white/35'}`}>
            <h3 className="text-[clamp(1.08rem,0.95rem+0.55vw,1.4rem)] leading-snug tracking-[-0.018em]">
              <button type="button" id={`${id}-b${i}`} aria-expanded={on} aria-controls={`${id}-p${i}`} onClick={() => set(on ? null : i)} className="flex min-h-[64px] w-full items-center justify-between gap-5 px-[clamp(18px,1.8vw,28px)] py-4 text-left font-bold">
                {x.q}
                <span className={`relative grid size-9 shrink-0 place-items-center rounded-full transition-colors duration-300 ${on ? 'bg-turquoise text-midnight' : 'bg-white/10 text-turquoise'}`} aria-hidden>
                  <span className="absolute h-[2.5px] w-3.5 rounded bg-current" />
                  <span className={`absolute h-3.5 w-[2.5px] rounded bg-current transition-transform duration-300 ${on ? 'scale-y-0' : ''}`} />
                </span>
              </button>
            </h3>
            <div id={`${id}-p${i}`} role="region" aria-labelledby={`${id}-b${i}`} className="grid transition-[grid-template-rows,visibility] duration-[420ms] ease-out-soft" style={{ gridTemplateRows: on ? '1fr' : '0fr', visibility: on ? 'visible' : 'hidden' }}>
              <div className="overflow-hidden">
                <p className={`max-w-[56em] px-[clamp(18px,1.8vw,28px)] pb-5 text-[clamp(1rem,0.94rem+0.25vw,1.15rem)] text-white/85`}>{x.a}</p>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}

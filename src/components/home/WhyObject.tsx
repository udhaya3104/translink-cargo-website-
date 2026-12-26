'use client'
import * as m from 'motion/react-m'

export type WhyKind = 'clipboard' | 'stack' | 'network' | 'dashboard' | 'phones' | 'receipt'

const art: Record<WhyKind, { w: number; h: number; alt: string }> = {
  clipboard: { w: 460, h: 422, alt: 'Clipboard with a completed checklist and a pen' },
  stack: { w: 680, h: 410, alt: 'Orange, blue and teal shipping containers stacked together' },
  network: { w: 732, h: 400, alt: 'Glowing connected network nodes' },
  dashboard: { w: 588, h: 432, alt: 'Desktop computer showing a logistics dashboard' },
  phones: { w: 564, h: 452, alt: 'Two smartphones, one for customers and one for drivers' },
  receipt: { w: 568, h: 436, alt: 'Printed receipt with a verification check mark' },
}
const soft = [0.22, 1, 0.36, 1] as const

/** Each object has one signature movement on reveal, then stays still until hover. The frame starts it, because the parts themselves begin outside or clipped. */
export function WhyObject({ kind }: { kind: WhyKind }) {
  const a = art[kind]
  return (
    <m.div initial="off" whileInView="on" viewport={{ once: true, amount: 0.6 }} className="relative flex h-[clamp(168px,12.9vw,224px)] items-end justify-center">
      <div className="relative h-full translate-x-[calc(var(--mx)*7px)] translate-y-[calc(var(--my)*5px)] transition-transform duration-500 ease-out-soft" style={{ aspectRatio: `${a.w}/${a.h}` }}>
        <m.img
          src={`/art/why-${kind}.webp`}
          alt={a.alt}
          width={a.w}
          height={a.h}
          loading="lazy"
          className="size-full"
          variants={kind === 'phones' ? { off: { rotate: -7, scale: 0.94 }, on: { rotate: 0, scale: 1 } } : kind === 'receipt' ? { off: { clipPath: 'inset(0 0 100% 0)' }, on: { clipPath: 'inset(0 0 0% 0)' } } : { off: { y: 14, scale: 0.96 }, on: { y: 0, scale: 1 } }}
          transition={{ duration: 1.1, ease: soft }}
        />
        {kind === 'clipboard' && (
          <svg viewBox="0 0 230 211" className="absolute inset-0 size-full" aria-hidden>
            {[
              [73, 77],
              [77, 112],
              [83, 147],
            ].map(([x, y], i) => (
              <m.path key={i} d={`m${x - 7} ${y} 5 6 10-13`} fill="none" stroke="#fff" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" variants={{ off: { pathLength: 0 }, on: { pathLength: 1 } }} transition={{ duration: 0.4, delay: 0.5 + i * 0.28 }} />
            ))}
          </svg>
        )}
        {kind === 'stack' && (
          <m.img
            src="/art/why-stack-top.webp"
            alt=""
            width={416}
            height={212}
            loading="lazy"
            className="absolute"
            style={{ left: '16.47%', top: '-1.46%', width: '61.18%' }}
            variants={{ off: { y: '-62%', opacity: 0 }, on: { y: '0%', opacity: 1 } }}
            transition={{ duration: 0.9, delay: 0.35, ease: soft }}
          />
        )}
        {kind === 'receipt' && (
          <m.img
            src="/art/why-receipt-badge.webp"
            alt=""
            width={196}
            height={196}
            loading="lazy"
            className="absolute"
            style={{ left: '55.6%', top: '48.6%', width: '34.5%' }}
            variants={{ off: { scale: 0, rotate: -40 }, on: { scale: 1, rotate: 0 } }}
            transition={{ duration: 0.55, delay: 0.85, ease: [0.34, 1.45, 0.64, 1] }}
          />
        )}
        {kind === 'network' &&
          [
            [59.5, 15.5, 0],
            [21, 39, 0.5],
            [84, 53, 1],
            [49, 56, 1.5],
          ].map(([x, y, d], i) => (
            <span key={i} aria-hidden className="absolute size-[13%] -translate-1/2" style={{ left: `${x}%`, top: `${y}%` }}>
              <span className="block size-full rounded-full border-2 border-turquoise opacity-0 group-hover:[animation:ping-soft_1.8s_ease-out_infinite]" style={{ animationDelay: `${d * 0.4}s`, aspectRatio: '1' }} />
            </span>
          ))}
        {kind === 'dashboard' && (
          <span aria-hidden className="absolute overflow-hidden" style={{ left: '32%', top: '17%', width: '58%', height: '52%' }}>
            <span className="absolute inset-y-0 left-0 w-1/3 bg-[linear-gradient(90deg,transparent,rgb(255_255_255/0.75),transparent)] opacity-0 group-hover:opacity-100 group-hover:[animation:sweep_1.2s_ease-out]" />
          </span>
        )}
      </div>
    </m.div>
  )
}

'use client'
import Link from 'next/link'
import { useCallback, useRef, type CSSProperties } from 'react'
import { movements, type Movement } from '@/content/movements'
import { Plate } from '@/components/plate/Plate'
import { emptyPlate, exportPlate, importPlate } from '@/components/plate/scenes'
import { Reveal } from '@/components/ui/Reveal'
import { Go, Out } from '@/components/ui/icons'
import { useSiteConfig } from '@/components/layout/SiteConfig'
import { track } from '@/lib/analytics'
import type { PlateEngine } from '@/lib/plate/engine'

const plates = { import: importPlate, export: exportPlate, empty: emptyPlate }
const shade = { import: '#d9f5ee', export: '#fdece3', empty: '#e3ebfe' }

function Card({ m, delay }: { m: Movement; delay: number }) {
  const engine = useRef<PlateEngine | null>(null)
  const raf = useRef(0)
  const { loaded, emptyBooking } = useSiteConfig()
  const external = m.id === 'empty'
  const pending = external && loaded && !emptyBooking

  // Ambient motion is calm; hover or touch eases it up.
  const energy = useCallback((to: number) => {
    cancelAnimationFrame(raf.current)
    const step = () => {
      const s = engine.current?.state
      if (!s) return
      s.drive += (to - s.drive) * 0.06
      if (Math.abs(to - s.drive) > 0.01) raf.current = requestAnimationFrame(step)
    }
    step()
  }, [])
  const onReady = useCallback((e: PlateEngine) => {
    engine.current = e
    e.state.drive = 0.55
    return () => {
      engine.current = null
      cancelAnimationFrame(raf.current)
    }
  }, [])
  const click = () => track(m.id === 'import' ? 'import_booking_click' : m.id === 'export' ? 'export_booking_click' : 'empty_booking_redirect', { source: 'cards' })
  const cls = 'day group relative block aspect-[481/251] overflow-hidden rounded-[22px] shadow-[0_30px_60px_-26px_rgb(0_8_20/0.95)] transition-[transform,box-shadow] duration-[420ms] ease-out-soft hover:-translate-y-1.5 hover:shadow-[0_44px_80px_-26px_rgb(0_8_20/1),0_0_60px_-10px_var(--glow)]'
  const inner = (
    <>
      <Plate def={plates[m.id]} sizes="(min-width: 1024px) 32vw, 100vw" alt={m.posterAlt} onReady={onReady} maxDpr={2} />
      <span className="pointer-events-none absolute inset-0" style={{ background: `linear-gradient(90deg, ${shade[m.id]} 26%, transparent 56%)` }} />
      <span className="absolute top-[17%] left-[5.6%] flex flex-col">
        <strong className="font-display text-[clamp(1.4rem,0.9rem+0.98vw,2rem)] leading-tight font-extrabold tracking-[-0.035em]">{m.title}</strong>
        <span className="mt-0.5 text-[clamp(0.95rem,0.72rem+0.52vw,1.25rem)] leading-snug text-ink">{m.short}</span>
        <span className="link-line mt-[9%] w-fit font-display text-[clamp(1rem,0.8rem+0.55vw,1.34rem)] font-bold text-teal-ink">
          {m.action} {external ? <Out /> : <Go />}
        </span>
      </span>
    </>
  )
  const props = { className: cls, style: { '--glow': m.accent } as CSSProperties, onClick: click, onPointerEnter: () => energy(1.25), onPointerLeave: () => energy(0.55) }
  return (
    <Reveal as="li" delay={delay}>
      {external ? (
        <a href={m.href} target={pending ? undefined : '_blank'} rel="noopener" {...props}>
          {inner}
          {!pending && <span className="sr-only">Opens the external booking portal in a new tab</span>}
        </a>
      ) : (
        <Link href={m.href} {...props}>
          {inner}
        </Link>
      )}
    </Reveal>
  )
}

export function BookingCards() {
  return (
    <section id="book" data-stage aria-labelledby="book-title" className="relative flex flex-col justify-center py-[clamp(56px,6vw,110px)] lg:min-h-[92svh]">
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-[1] bg-[radial-gradient(60%_34%_at_50%_16%,rgb(3_19_38/.7),transparent)]" />
      <div className="mx-auto w-full max-w-[1640px] px-[clamp(16px,1.6vw,32px)]">
        <Reveal>
          <h2 id="book-title" className="on-scene text-center text-[clamp(2rem,1.1rem+3vw,4rem)]">
            What would you like to <span className="text-turquoise">book?</span>
          </h2>
        </Reveal>
        <ul className="mt-[clamp(22px,2.2vw,40px)] grid gap-5 md:max-lg:mx-auto md:max-lg:max-w-[640px] lg:grid-cols-3">
          {movements.map((m, i) => (
            <Card key={m.id} m={m} delay={i * 0.12} />
          ))}
        </ul>
      </div>
    </section>
  )
}

'use client'
import dynamic from 'next/dynamic'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useReducedMotion } from '@/hooks/useMotionPrefs'
import type { WorldKind } from '@/lib/three/world'
import { getSceneCapability, markScenesSlow } from '@/lib/utilities/capability'

const Scene = dynamic(() => import('@/components/three/WorldScene'), { ssr: false })

/**
 * Puts one moving 3D terminal behind a run of page sections. Every child marked
 * `data-stage` is a camera shot. A still of the same scene is shown first, and
 * stays in place without WebGL or with reduced motion.
 * Sections in between without `data-stage` bring their own background; the scene
 * pauses while only those are on screen. `lazy` is for worlds below the fold: the
 * 3D code waits for the visitor's first move.
 */
export function World({ kind, lazy = false, children }: { kind: WorldKind; lazy?: boolean; children: ReactNode }) {
  const wrap = useRef<HTMLDivElement>(null)
  const marks = useRef<number[]>([])
  const [ready, setReady] = useState(false)
  const [live, setLive] = useState(false)
  const reduced = useReducedMotion()
  const [visible, setVisible] = useState(false)
  const [slow, setSlow] = useState(false)
  const cap = ready && !reduced && !slow ? getSceneCapability() : null

  // Too slow on this device: the still image underneath takes over
  const drop = () => {
    markScenesSlow()
    setSlow(true)
    setLive(false)
  }

  useEffect(() => {
    const el = wrap.current
    if (!el) return
    const stages = [...el.querySelectorAll<HTMLElement>('[data-stage]')]
    // The camera moves on where two stages meet, or half-way through what lies between them
    const measure = () => {
      const r = stages.map((n) => n.getBoundingClientRect())
      marks.current = r.slice(1).map((b, i) => (r[i].bottom + b.top) / 2 + window.scrollY)
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    const seen = new Set<Element>()
    const io = new IntersectionObserver((list) => {
      for (const e of list) seen[e.isIntersecting ? 'add' : 'delete'](e.target)
      setVisible(seen.size > 0)
    })
    stages.forEach((n) => io.observe(n))
    // Let the page text and the still paint before the 3D code is fetched
    const go = () => setReady(true)
    const id = lazy ? 0 : window.setTimeout(go, 250)
    const hints = lazy ? (['scroll', 'pointermove', 'touchstart', 'keydown'] as const) : []
    for (const h of hints) window.addEventListener(h, go, { once: true, passive: true })
    return () => {
      ro.disconnect()
      io.disconnect()
      for (const h of hints) window.removeEventListener(h, go)
      window.clearTimeout(id)
    }
  }, [lazy])

  return (
    <div ref={wrap} className="on-dark relative isolate overflow-x-clip bg-night text-white [clip-path:inset(0)]">
      <div aria-hidden className="fixed inset-x-0 top-0 -z-10 h-lvh" data-world={kind} data-world-live={live || undefined}>
        <picture>
          <source media="(max-width: 1023px)" srcSet={`/art/world-${kind}-m.webp`} />
          <img src={`/art/world-${kind}.webp`} alt="" width={1600} height={900} fetchPriority={lazy ? 'low' : 'high'} loading={lazy ? 'lazy' : undefined} className="absolute inset-0 size-full object-cover" />
        </picture>
        {cap?.webgl && (
          <div className={`absolute inset-0 transition-opacity duration-1000 ${live ? 'opacity-100' : 'opacity-0'}`}>
            <Scene kind={kind} active={visible} tier={cap.tier > 1 ? 2 : 1} marks={marks} onLive={() => setLive(true)} onSlow={drop} />
          </div>
        )}
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgb(3_19_38/.42),transparent_24%,transparent_72%,rgb(3_19_38/.5))]" />
      </div>
      {children}
    </div>
  )
}

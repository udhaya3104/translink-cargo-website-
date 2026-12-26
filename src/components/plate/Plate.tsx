'use client'
import { useEffect, useRef } from 'react'
import type { PlateEngine } from '@/lib/plate/engine'
import type { PlateDef } from '@/lib/plate/types'
import { getCapability } from '@/lib/utilities/capability'
import { useReducedMotion } from '@/hooks/useMotionPrefs'

interface Props {
  def: PlateDef
  sizes: string
  alt: string
  priority?: boolean
  /** object-position in percent, desktop and mobile */
  pos?: [number, number]
  posMobile?: [number, number]
  className?: string
  maxDpr?: number
  /** Fades the poster out once live – needed when the artwork has transparent edges. */
  swap?: boolean
  onReady?: (e: PlateEngine) => void | (() => void)
}

const set = (d: PlateDef, ext: string) => d.posterWidths.map((w) => `${d.poster}-${w}.${ext} ${w}w`).join(', ')

/** Runs work after load, when the main thread is quiet. */
function whenIdle(cb: () => void) {
  let id = 0
  const go = () => {
    id = 'requestIdleCallback' in window ? window.requestIdleCallback(cb, { timeout: 1800 }) : (setTimeout(cb, 200) as unknown as number)
  }
  if (document.readyState === 'complete') go()
  else window.addEventListener('load', go, { once: true })
  return () => {
    window.removeEventListener('load', go)
    if (id && 'cancelIdleCallback' in window) window.cancelIdleCallback(id)
  }
}

export function Plate({ def, sizes, alt, priority, pos = [50, 50], posMobile, className = '', maxDpr = 1.5, swap, onReady }: Props) {
  const host = useRef<HTMLDivElement>(null)
  const ready = useRef(onReady)
  const reduced = useReducedMotion()
  const [px, py] = pos
  const [mx, my] = posMobile ?? pos

  useEffect(() => {
    ready.current = onReady
  })

  useEffect(() => {
    const el = host.current
    if (!el || reduced) return
    let engine: PlateEngine | null = null
    let undo: void | (() => void)
    let loading = false
    let near = false
    let inView = false
    let gone = false
    const desktop = window.matchMedia('(min-width: 1024px)')

    const setView = () => {
      if (engine) engine.view = desktop.matches ? { ax: px / 100, ay: py / 100 } : { ax: mx / 100, ay: my / 100 }
    }
    const start = async () => {
      if (loading || engine || gone || !near) return
      if (!getCapability().webgl) return
      loading = true
      try {
        const { PlateEngine } = await import('@/lib/plate/engine')
        if (gone || !near) return
        const e = new PlateEngine(def, el, desktop.matches ? maxDpr : Math.min(maxDpr, 1.4))
        engine = e
        setView()
        await e.load()
        if (gone || engine !== e) return e.destroy()
        el.appendChild(e.canvas)
        undo = ready.current?.(e)
        e.setVisible(inView)
        requestAnimationFrame(() => (el.dataset.live = 'true'))
      } catch {
        // The poster is already on screen, so a failed context is not an error for the visitor.
        engine?.destroy()
        engine = null
      } finally {
        loading = false
      }
    }
    const stop = () => {
      undo?.()
      undo = undefined
      engine?.destroy()
      engine = null
      delete el.dataset.live
    }
    let cancelIdle = () => {}
    const io = new IntersectionObserver(
      ([x]) => {
        near = x.isIntersecting
        if (near) {
          cancelIdle()
          cancelIdle = whenIdle(start)
        } else if (engine) stop()
      },
      { rootMargin: desktop.matches ? '90% 0px 90% 0px' : '35% 0px 35% 0px' },
    )
    const vis = new IntersectionObserver(([x]) => {
      inView = x.isIntersecting
      engine?.setVisible(inView)
    })
    const ro = new ResizeObserver(() => {
      setView()
      engine?.resize()
    })
    const move = (ev: PointerEvent) => {
      if (!engine || !inView || ev.pointerType === 'touch') return
      const r = el.getBoundingClientRect()
      engine.pointer(((ev.clientX - r.left) / r.width) * 2 - 1, ((ev.clientY - r.top) / r.height) * 2 - 1)
    }
    io.observe(el)
    vis.observe(el)
    ro.observe(el)
    window.addEventListener('pointermove', move, { passive: true })
    return () => {
      gone = true
      cancelIdle()
      io.disconnect()
      vis.disconnect()
      ro.disconnect()
      window.removeEventListener('pointermove', move)
      stop()
    }
  }, [def, reduced, px, py, mx, my, maxDpr])

  const style = { '--pos': `${px}% ${py}%`, '--pos-m': `${mx}% ${my}%` } as React.CSSProperties
  const w = def.posterWidths[Math.min(1, def.posterWidths.length - 1)]
  return (
    <div ref={host} className={`plate ${className}`} style={style} data-swap={swap || undefined} data-plate={def.id}>
      <picture>
        <source type="image/avif" srcSet={set(def, 'avif')} sizes={sizes} />
        <img
          src={`${def.poster}-${w}.webp`}
          srcSet={set(def, 'webp')}
          sizes={sizes}
          alt={alt}
          width={def.size[0]}
          height={def.size[1]}
          decoding="async"
          loading={priority ? 'eager' : 'lazy'}
          fetchPriority={priority ? 'high' : 'auto'}
        />
      </picture>
    </div>
  )
}

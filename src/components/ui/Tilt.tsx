'use client'
import { useRef, type ReactNode } from 'react'

/**
 * Publishes the pointer position as --mx / --my (-1..1) so children can use
 * `translate: calc(var(--mx) * 8px)` for depth. Mouse only; touch stays still.
 */
export function Tilt({ children, className = '', max = 0 }: { children: ReactNode; className?: string; max?: number }) {
  const ref = useRef<HTMLDivElement>(null)
  const set = (x: number, y: number) => {
    ref.current?.style.setProperty('--mx', x.toFixed(3))
    ref.current?.style.setProperty('--my', y.toFixed(3))
  }
  return (
    <div
      ref={ref}
      className={`[--mx:0] [--my:0] ${className}`}
      style={max ? { transform: `perspective(1100px) rotateX(calc(var(--my) * ${-max}deg)) rotateY(calc(var(--mx) * ${max}deg))`, transition: 'transform 320ms cubic-bezier(.22,1,.36,1)' } : undefined}
      onPointerMove={(e) => {
        if (e.pointerType !== 'mouse') return
        const r = e.currentTarget.getBoundingClientRect()
        set(((e.clientX - r.left) / r.width) * 2 - 1, ((e.clientY - r.top) / r.height) * 2 - 1)
      }}
      onPointerLeave={() => set(0, 0)}
    >
      {children}
    </div>
  )
}

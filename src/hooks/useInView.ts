'use client'
import { useEffect, useState, type RefObject } from 'react'

/** near: within `margin` of the viewport (mount), visible: on screen now (animate), seen: has been on screen. */
export function useInView(ref: RefObject<Element | null>, margin = '60% 0px') {
  const [s, set] = useState({ near: false, visible: false, seen: false })
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const a = new IntersectionObserver(([e]) => set((p) => (p.near === e.isIntersecting ? p : { ...p, near: e.isIntersecting })), { rootMargin: margin })
    const b = new IntersectionObserver(([e]) => set((p) => (p.visible === e.isIntersecting ? p : { ...p, visible: e.isIntersecting, seen: p.seen || e.isIntersecting })))
    a.observe(el)
    b.observe(el)
    return () => {
      a.disconnect()
      b.disconnect()
    }
  }, [ref, margin])
  return s
}

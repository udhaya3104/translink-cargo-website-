'use client'
import { useSyncExternalStore } from 'react'

const q = '(prefers-reduced-motion: reduce)'
const sub = (cb: () => void) => {
  const m = window.matchMedia(q)
  m.addEventListener('change', cb)
  return () => m.removeEventListener('change', cb)
}
export const useReducedMotion = () => useSyncExternalStore(sub, () => window.matchMedia(q).matches, () => false)

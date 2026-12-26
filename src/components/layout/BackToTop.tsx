'use client'
import { ArrowUp } from 'lucide-react'

export function BackToTop() {
  return (
    <button type="button" aria-label="Back to top" className="grid size-11 place-items-center border-l border-teal-2/50 pl-4 text-turquoise transition-transform hover:-translate-y-1" onClick={() => window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })}>
      <ArrowUp size={28} aria-hidden />
    </button>
  )
}

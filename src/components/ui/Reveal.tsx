'use client'
import * as m from 'motion/react-m'
import type { ReactNode } from 'react'

const from = {
  up: { y: 34 },
  left: { x: -56 },
  right: { x: 56 },
  none: {},
} as const

interface Props {
  children: ReactNode
  className?: string
  delay?: number
  dir?: keyof typeof from
  as?: 'div' | 'li' | 'section'
  amount?: number
}

/** Section reveal on the shared 800 ms token. Reduced motion is handled by MotionProvider. */
export function Reveal({ children, className, delay = 0, dir = 'up', as = 'div', amount = 0.25 }: Props) {
  const C = m[as]
  return (
    <C
      data-reveal
      className={className}
      initial={{ opacity: 0, ...from[dir] }}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={{ once: true, amount }}
      transition={{ duration: 0.8, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </C>
  )
}

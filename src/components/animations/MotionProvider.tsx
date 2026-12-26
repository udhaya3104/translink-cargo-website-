'use client'
import { LazyMotion, MotionConfig } from 'motion/react'
import type { ReactNode } from 'react'

const features = () => import('./features').then((r) => r.default)

export function MotionProvider({ children }: { children: ReactNode }) {
  return (
    <LazyMotion features={features} strict>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </LazyMotion>
  )
}

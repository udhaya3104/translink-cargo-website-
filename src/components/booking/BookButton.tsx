'use client'
import type { ReactNode } from 'react'
import type { ContainerSizeId } from '@/types/container'
import { track } from '@/lib/analytics'
import { Go, Out } from '@/components/ui/icons'
import { useBooking } from './BookingProvider'

interface Props {
  variant?: 'bright' | 'teal' | 'navy'
  size?: ContainerSizeId
  source: string
  className?: string
  icon?: 'go' | 'out'
  children?: ReactNode
}

/** Every general "Book Container" action. A real link to /book, enhanced into the selector. */
export function BookButton({ variant = 'bright', size, source, className = '', icon = 'go', children = 'Book Container' }: Props) {
  const { open } = useBooking()
  return (
    <a
      href={size ? `/book?size=${size}` : '/book'}
      className={`btn btn-${variant} ${className}`}
      aria-haspopup="dialog"
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey) return
        e.preventDefault()
        if (source === 'hero') track('hero_book_click')
        open({ size, source })
      }}
    >
      {children}
      {icon === 'go' ? <Go /> : <Out />}
    </a>
  )
}

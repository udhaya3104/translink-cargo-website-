'use client'
import { X } from 'lucide-react'
import Link from 'next/link'
import { useEffect, useRef } from 'react'
import { mainNav } from '@/config/navigation'
import { BookButton } from '@/components/booking/BookButton'
import { Logo } from '@/components/ui/Logo'
import { isActive } from './Header'

const extra = [
  { label: 'For Transporters', href: '/transporters' },
  { label: 'Mobile Apps', href: '/download' },
  { label: 'FAQs', href: '/faq' },
]

export function MobileMenu({ open, onClose, path }: { open: boolean; onClose: () => void; path: string }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (open && !d.open) d.showModal()
    if (!open && d.open) d.close()
    document.documentElement.style.overflow = open ? 'hidden' : ''
    return () => {
      document.documentElement.style.overflow = ''
    }
  }, [open])
  return (
    <dialog
      ref={ref}
      aria-label="Menu"
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      className="m-0 ml-auto h-dvh max-h-none w-[min(400px,90vw)] max-w-none translate-x-0 border-0 bg-[linear-gradient(170deg,#0a3550,#04182b_60%)] p-0 text-ink shadow-2xl backdrop:bg-midnight/60 open:animate-[menu-in_0.38s_cubic-bezier(0.22,1,0.36,1)]"
    >
      <div className="flex h-full flex-col overflow-y-auto px-6 pb-[max(24px,env(safe-area-inset-bottom))]">
        <div className="flex h-[var(--header)] shrink-0 items-center justify-between">
          <Logo dark className="text-[1.35rem]" />
          <button type="button" onClick={onClose} className="grid size-11 place-items-center rounded-xl" aria-label="Close menu">
            <X size={26} aria-hidden />
          </button>
        </div>
        <nav aria-label="Mobile" className="mt-2">
          <ul>
            {mainNav.map((n) => (
              <li key={n.href} className="border-b border-line">
                <Link href={n.href} onClick={onClose} aria-current={isActive(path, n.href) ? 'page' : undefined} className="flex min-h-14 items-center font-display text-[1.25rem] font-bold tracking-[-0.02em] aria-[current=page]:text-teal-ink">
                  {n.label}
                </Link>
                {n.children && (
                  <ul className="pb-3">
                    {n.children.map((c) => (
                      <li key={c.href}>
                        <Link href={c.href} onClick={onClose} className="flex min-h-11 items-center border-l-2 border-turquoise/50 pl-4 text-body">
                          {c.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
          <ul className="mt-4">
            {extra.map((n) => (
              <li key={n.href}>
                <Link href={n.href} onClick={onClose} className="flex min-h-11 items-center text-body">
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="mt-auto pt-6" onClick={onClose}>
          <BookButton source="mobile_menu" className="w-full" />
        </div>
      </div>
    </dialog>
  )
}

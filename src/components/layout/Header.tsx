'use client'
import { ChevronDown, Menu } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { mainNav } from '@/config/navigation'
import { BookButton } from '@/components/booking/BookButton'
import { Logo } from '@/components/ui/Logo'
import { MobileMenu } from './MobileMenu'

export const isActive = (path: string, href: string) => (href === '/' ? path === '/' : path === href || path.startsWith(`${href}/`))

export function Header() {
  const path = usePathname()
  const [scrolled, setScrolled] = useState(false)
  const [drop, setDrop] = useState(false)
  const [menu, setMenu] = useState(false)
  const li = useRef<HTMLLIElement>(null)

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])

  return (
    <header className={`sticky top-0 z-50 h-[var(--header)] border-b border-white/10 bg-[linear-gradient(180deg,#07263d,#051b30)] transition-shadow duration-300 ${scrolled ? 'shadow-[0_18px_40px_-18px_rgb(0_8_20/0.9)]' : ''}`}>
      <div className="wrap flex h-full items-center justify-between gap-4">
        <Link href="/" aria-label="TRANSLINK CARGO – home" className="shrink-0">
          <Logo dark className="max-[350px]:!text-[1.02rem] max-[380px]:!text-[1.22rem] max-sm:text-[1.44rem] sm:max-lg:text-[1.7rem] lg:max-xl:!text-[1.38rem]" />
        </Link>

        <nav aria-label="Main" className="hidden h-full lg:block">
          <ul className="flex h-full items-center gap-[clamp(18px,3.1vw,56px)]">
            {mainNav.map((n) => {
              const on = isActive(path, n.href)
              const link = (
                <Link
                  href={n.href}
                  aria-current={on ? 'page' : undefined}
                  className={`relative flex h-full items-center px-2 font-display text-[1.05rem] font-semibold tracking-[-0.01em] transition-colors after:absolute after:inset-x-0 after:bottom-3 after:h-[3px] after:origin-left after:rounded-full after:bg-turquoise after:transition-transform after:duration-300 ${on ? 'text-teal-ink after:scale-x-100' : 'text-ink after:scale-x-0 hover:text-teal-ink hover:after:scale-x-100'}`}
                >
                  {n.label}
                </Link>
              )
              if (!n.children)
                return (
                  <li key={n.href} className="h-full">
                    {link}
                  </li>
                )
              return (
                <li
                  key={n.href}
                  ref={li}
                  className="relative flex h-full items-center"
                  onMouseEnter={() => setDrop(true)}
                  onMouseLeave={() => setDrop(false)}
                  onBlur={(e) => !li.current?.contains(e.relatedTarget as Node) && setDrop(false)}
                  onKeyDown={(e) => {
                    if (e.key === 'Escape') {
                      setDrop(false)
                      li.current?.querySelector('button')?.focus()
                    }
                  }}
                >
                  {link}
                  <button type="button" className="grid size-8 place-items-center rounded-md" aria-label="Show services" aria-expanded={drop} aria-controls="services-menu" onClick={(e) => setDrop((v) => e.detail > 0 || !v)}>
                    <ChevronDown size={18} aria-hidden className={`transition-transform duration-300 ${drop ? 'rotate-180' : ''}`} />
                  </button>
                  <div
                    id="services-menu"
                    className={`absolute top-[calc(100%-6px)] left-1/2 w-[320px] -translate-x-1/2 pt-3 transition-[opacity,transform,visibility] duration-300 ${drop ? 'visible translate-y-0 opacity-100' : 'invisible -translate-y-2 opacity-0'}`}
                  >
                    <ul className="rounded-[18px] border border-white/16 bg-[#07263d] p-2 shadow-[0_30px_60px_-24px_rgb(0_8_20/0.95)]">
                      {n.children.map((c) => (
                        <li key={c.href}>
                          <Link href={c.href} onClick={() => setDrop(false)} className="block rounded-xl px-4 py-3 transition-colors hover:bg-soft-mint focus-visible:bg-soft-mint">
                            <span className="block font-display font-bold text-ink">{c.label}</span>
                            <span className="text-sm text-body">{c.note}</span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                </li>
              )
            })}
          </ul>
        </nav>

        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          <BookButton icon="out" source="header" className="max-lg:!min-h-[44px] max-sm:!px-3.5 max-sm:!text-[0.92rem] sm:!text-[1rem] lg:!px-7">
            <span className="max-[470px]:hidden">Book Container</span>
            <span className="min-[471px]:hidden">Book</span>
          </BookButton>
          <button type="button" className="grid size-11 place-items-center rounded-xl text-ink lg:hidden" aria-label="Open menu" aria-expanded={menu} onClick={() => setMenu(true)}>
            <Menu size={26} aria-hidden />
          </button>
        </div>
      </div>
      <MobileMenu open={menu} onClose={() => setMenu(false)} path={path} />
    </header>
  )
}

import Link from 'next/link'
import { footerNav } from '@/config/navigation'
import { BookButton } from '@/components/booking/BookButton'
import { ScenePlate } from '@/components/plate/ScenePlate'
import { Logo } from '@/components/ui/Logo'
import { Out } from '@/components/ui/icons'
import { BackToTop } from './BackToTop'

const link = 'inline-flex min-h-10 items-center gap-1.5 bg-[linear-gradient(currentColor,currentColor)] bg-[length:0%_1.5px] bg-[0_78%] bg-no-repeat text-[clamp(1rem,1.22vw,1.35rem)] whitespace-nowrap text-white/94 transition-[background-size,color] duration-300 hover:bg-[length:100%_1.5px] hover:text-mint'

export function Footer() {
  return (
    <footer className="on-dark relative isolate bg-midnight text-white">
      <div className="relative overflow-hidden lg:h-[max(600px,min(50.4vw,900px))]">
        <div className="absolute inset-x-0 bottom-0 -z-10 h-[clamp(260px,72vw,520px)] lg:inset-0 lg:h-auto">
          <ScenePlate scene="footer" sizes="(min-width:1024px) 100vw, 170vw" pos={[50, 100]} posMobile={[52, 100]} alt="" />
          <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,#031326_0%,transparent_30%)] lg:bg-[linear-gradient(180deg,rgb(3_19_38/0.7),transparent_52%)]" />
        </div>
        <div className="wrap max-w-[1720px] grid gap-10 pt-[clamp(44px,4.2vw,80px)] max-lg:pb-[clamp(240px,66vw,480px)] lg:grid-cols-[1.02fr_1.38fr] lg:gap-[3vw]">
          <div>
            <Logo dark className="text-[clamp(1.6rem,2.85vw,3.1rem)]" />
            <p className="mt-[clamp(18px,2.5vw,44px)] max-w-[11.5em] font-display text-[clamp(1.6rem,1rem+2.35vw,3.7rem)] leading-[1.08] font-extrabold tracking-[-0.03em]">
              Connecting cargo owners with transport providers<span className="text-turquoise">.</span>
            </p>
            <BookButton source="footer" className="mt-[clamp(18px,2vw,34px)] lg:!min-h-[clamp(52px,3.8vw,66px)] lg:!rounded-[18px] lg:!text-[clamp(1.05rem,1.75vw,1.8rem)]" />
          </div>
          <nav aria-label="Footer" className="grid grid-cols-2 content-start gap-x-5 gap-y-8 sm:grid-cols-4 lg:pt-[clamp(56px,6.6vw,118px)]">
            {footerNav.map((c) => (
              <div key={c.title}>
                <h2 className="text-[clamp(1.15rem,1.85vw,2rem)] tracking-[-0.02em] text-turquoise">{c.title}</h2>
                <ul className="mt-[clamp(6px,0.8vw,14px)]">
                  {c.items.map((i) => (
                    <li key={i.href}>
                      <Link href={i.href} className={link}>
                        {i.label}
                        {i.external && <Out width={12} height={12} className="shrink-0" />}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>
      </div>
      <div className="border-t-2 border-teal-2 bg-midnight">
        <div className="wrap flex max-w-[1720px] flex-wrap items-center justify-between gap-x-8 gap-y-2 py-4 text-[clamp(0.95rem,1.25vw,1.3rem)] lg:py-6">
          <p>© {new Date().getFullYear()} TRANSLINK CARGO</p>
          <div className="flex flex-wrap items-center gap-x-[clamp(18px,3vw,52px)]">
            <Link href="/privacy-policy" className={link}>
              Privacy Policy
            </Link>
            <Link href="/terms" className={link}>
              Terms &amp; Conditions
            </Link>
            <BackToTop />
          </div>
        </div>
      </div>
    </footer>
  )
}

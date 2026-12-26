'use client'
import { useSiteConfig } from '@/components/layout/SiteConfig'
import { track } from '@/lib/analytics'

const store = { android: { top: 'Get it on', name: 'Google Play' }, ios: { top: 'Download on the', name: 'App Store' } } as const

/** Store buttons appear only for verified store URLs; otherwise an honest Coming Soon. */
export function AppLinks({ app, dark = true, className = '' }: { app: 'customer' | 'driver'; dark?: boolean; className?: string }) {
  const { apps } = useSiteConfig()
  const links = (['android', 'ios'] as const).flatMap((p) => (apps[app][p] ? [{ p, href: apps[app][p]! }] : []))
  if (!links.length)
    return (
      <span className={`inline-flex min-h-[clamp(44px,3.4vw,58px)] items-center rounded-full border-[2.5px] px-[clamp(22px,2vw,36px)] font-display text-[clamp(1.05rem,1.65vw,1.75rem)] font-bold ${dark ? 'border-turquoise text-turquoise' : 'border-teal text-teal-ink'} ${className}`}>
        Coming Soon
      </span>
    )
  return (
    <span className={`inline-flex flex-wrap gap-3 ${className}`}>
      {links.map(({ p, href }) => (
        <a key={p} href={href} target="_blank" rel="noopener" onClick={() => track(app === 'customer' ? 'customer_app_click' : 'driver_app_click', { platform: p })} className="btn !justify-start border border-white/30 bg-black text-left text-white">
          <span>
            <span className="block text-[0.7rem] leading-none font-medium opacity-80">{store[p].top}</span>
            {store[p].name}
          </span>
        </a>
      ))}
    </span>
  )
}

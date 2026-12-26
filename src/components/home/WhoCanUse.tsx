import Link from 'next/link'
import { BookButton } from '@/components/booking/BookButton'
import { Go, Tick } from '@/components/ui/icons'
import { Reveal } from '@/components/ui/Reveal'
import { Tilt } from '@/components/ui/Tilt'
import { TransporterLink } from './TransporterLink'

const customers = ['Importers & exporters', 'Customs brokers (CHAs)', 'Freight forwarders', 'Cargo owners']
const transporters = ['Transport companies', 'Fleet owners', 'Truck owners', 'Drivers']

const layer = 'transition-transform duration-500 ease-out-soft'

function List({ items }: { items: string[] }) {
  return (
    <ul className="mt-[clamp(14px,1.7vw,30px)] grid gap-[clamp(8px,0.85vw,14px)]">
      {items.map((t, i) => (
        <Reveal as="li" key={t} delay={0.35 + i * 0.12} dir="left" className="flex items-center gap-3 text-[clamp(1.02rem,1.42vw,1.5rem)] leading-snug">
          <span className="grid size-[clamp(24px,1.95vw,32px)] shrink-0 place-items-center rounded-full bg-turquoise text-midnight">
            <Tick />
          </span>
          {t}
        </Reveal>
      ))}
    </ul>
  )
}

/** Turns the daylight artwork into dusk so the panels sit in the night scene. */
function Dusk({ from, to }: { from: string; to: string }) {
  return (
    <>
      <div aria-hidden className="absolute inset-0 z-0 mix-blend-multiply" style={{ background: `linear-gradient(100deg, ${from} 12%, ${to} 92%)` }} />
      <div aria-hidden className="absolute inset-0 z-[1]" style={{ background: `linear-gradient(90deg, ${from}f2 8%, ${from}80 40%, transparent 66%), radial-gradient(60% 50% at 78% 88%, rgb(25 229 196 / .28), transparent)` }} />
    </>
  )
}

/** Light trails that switch on with hover or focus. */
function Trails() {
  return (
    <svg viewBox="0 0 500 220" preserveAspectRatio="none" aria-hidden className="pointer-events-none absolute right-0 bottom-0 z-[3] h-[38%] w-[62%] opacity-70 transition-opacity duration-700 group-hover:opacity-100">
      {[
        ['M0 218C190 212 360 150 500 22', '#19e5c4', 5],
        ['M30 220C220 214 380 166 500 62', '#8ffbe8', 2],
        ['M90 220C260 214 400 186 500 112', '#ffad32', 4],
      ].map(([d, c, w], i) => (
        <g key={i} fill="none" strokeLinecap="round" stroke={c as string}>
          <path d={d as string} strokeWidth={(w as number) * 4} opacity=".22" />
          <path d={d as string} strokeWidth={w as number} opacity=".8" />
          <path d={d as string} strokeWidth={w as number} stroke="#fff" strokeDasharray="4 20" className="opacity-0 transition-opacity duration-500 group-hover:opacity-90 group-hover:[animation:dash_0.9s_linear_infinite]" />
        </g>
      ))}
    </svg>
  )
}

const panel = 'group relative h-full min-h-[clamp(600px,150vw,680px)] overflow-hidden rounded-[26px] border border-white/16 shadow-[0_50px_90px_-40px_rgb(0_8_20/1)] sm:min-h-[560px] lg:min-h-0 lg:aspect-[811/597]'
const copy = 'relative z-[4] p-[clamp(20px,2.1vw,38px)] lg:pt-[clamp(28px,3.5vw,64px)]'
const title = 'border-l-[clamp(6px,0.62vw,10px)] border-amber pl-[clamp(12px,1vw,18px)] text-[clamp(1.7rem,1rem+2vw,3rem)] leading-[1.1]'
const sub = 'mt-[clamp(10px,1.2vw,22px)] font-display text-[clamp(1.12rem,1.62vw,1.75rem)] leading-tight font-bold tracking-[-0.02em]'

export function WhoCanUse() {
  return (
    <section id="who-can-use" data-stage aria-labelledby="who-title" className="relative py-[clamp(64px,7vw,130px)]">
      <div className="mx-auto w-full max-w-[1720px] px-[clamp(14px,1.1vw,24px)]">
        <Reveal className="text-center">
          <h2 id="who-title" className="on-scene inline-block text-[clamp(2rem,1rem+3.9vw,4.7rem)]">
            Who can use <span className="text-turquoise">TRANSLINK CARGO?</span>
          </h2>
          <svg viewBox="0 0 420 40" aria-hidden className="mx-auto mt-1 w-[clamp(180px,25vw,420px)] translate-x-[14%] lg:translate-x-[45%]">
            <path d="M4 36C90 8 170 4 236 2 160 10 80 18 4 36Z" fill="#0cc4b0" />
            <path d="M150 18c90-14 180-10 266 2-90-8-180-8-266-2Z" fill="#ffad32" />
          </svg>
        </Reveal>

        <div className="mt-[clamp(20px,2.4vw,44px)] grid gap-4 lg:grid-cols-2">
          <Reveal dir="left" amount={0.15}>
            <Tilt className={`${panel} bg-[#0a3f50]`}>
              <img src="/art/who-customers-1622.webp" srcSet="/art/who-customers-900.webp 900w, /art/who-customers-1622.webp 1622w" sizes="(min-width:1024px) 50vw, 100vw" alt="" width={1622} height={1192} loading="lazy" className={`absolute inset-0 size-full scale-105 object-cover object-[78%_50%] translate-x-[calc(var(--mx)*-6px)] lg:object-center ${layer}`} />
              <Dusk from="#073043" to="#0d7f86" />
              <img src="/art/tablet-3d.webp" alt="Tablet showing the TRANSLINK CARGO container booking screen" width={1100} height={921} loading="lazy" className={`absolute right-[1%] bottom-[2%] z-[2] w-[min(78%,430px)] translate-x-[calc(var(--mx)*14px)] translate-y-[calc(var(--my)*10px)] drop-shadow-[0_34px_34px_rgb(7_29_54/0.38)] lg:bottom-[4%] lg:w-[52%] ${layer}`} />
              <Trails />
              <div className={copy}>
                <h3 className={title}>For Customers</h3>
                <p className={sub}>Book container transport.</p>
                <List items={customers} />
                <BookButton source="who_customers" className="mt-[clamp(18px,2.3vw,42px)] lg:!min-h-[clamp(50px,4.2vw,74px)] lg:!px-[2.4vw] lg:!text-[clamp(1.05rem,1.65vw,1.75rem)]" />
              </div>
            </Tilt>
          </Reveal>

          <Reveal dir="right" amount={0.15}>
            <Tilt className={`${panel} bg-[#0c3557]`}>
              <img src="/art/who-transporters-1626.webp" srcSet="/art/who-transporters-900.webp 900w, /art/who-transporters-1626.webp 1626w" sizes="(min-width:1024px) 50vw, 100vw" alt="" width={1626} height={1192} loading="lazy" className={`absolute inset-0 size-full scale-105 object-cover translate-x-[calc(var(--mx)*-6px)] ${layer}`} />
              <Dusk from="#06223f" to="#2c6ea6" />
              <div className="absolute right-[-8%] bottom-[4%] z-[1] w-[min(96%,560px)] lg:right-[-17%] lg:bottom-[15%] lg:w-[78%]">
                <span className="absolute inset-x-[4%] bottom-[1%] h-[13%] rounded-[50%] bg-[#020c18]/80 blur-xl" aria-hidden />
                <img src="/art/about-truck.webp" alt="White container truck with a teal TRANSLINK CARGO container" width={1056} height={632} loading="lazy" className={`relative w-full translate-x-[calc(var(--mx)*7px)] ${layer}`} />
              </div>
              <img src="/art/phone-3d.webp" alt="Smartphone showing the driver registration screen" width={738} height={1483} loading="lazy" className={`absolute right-[5%] bottom-[3%] z-[2] w-[min(31%,170px)] translate-x-[calc(var(--mx)*18px)] translate-y-[calc(var(--my)*12px)] drop-shadow-[0_30px_30px_rgb(7_29_54/0.42)] lg:right-[6%] lg:bottom-[3%] lg:w-[23.5%] ${layer}`} />
              <Trails />
              <div className={copy}>
                <h3 className={title}>For Transporters</h3>
                <p className={`${sub} max-w-[13em]`}>Find eligible booking opportunities.</p>
                <List items={transporters} />
                <TransporterLink className="mt-[clamp(18px,2.3vw,42px)] lg:!min-h-[clamp(50px,4.2vw,74px)] lg:!px-[2vw] lg:!text-[clamp(1.05rem,1.6vw,1.7rem)]" />
              </div>
            </Tilt>
          </Reveal>
        </div>
        <p className="on-scene mt-5 text-center text-[1.02rem] text-white">
          Driver registration happens in the Driver App.{' '}
          <Link href="/transporters" className="font-semibold text-teal-ink underline underline-offset-4">
            See how joining works <Go className="inline" />
          </Link>
        </p>
      </div>
    </section>
  )
}

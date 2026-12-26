import { Reveal } from '@/components/ui/Reveal'
import { Tilt } from '@/components/ui/Tilt'
import { WhyObject, type WhyKind } from './WhyObject'

const cards: { kind: WhyKind; title: string; text: string; glow: string }[] = [
  { kind: 'clipboard', title: 'Simple booking', text: 'Enter your route and cargo details.', glow: 'rgb(25 229 196 / .42)' },
  { kind: 'stack', title: 'Three movement types', text: 'Import, export or move empty containers.', glow: 'rgb(255 138 60 / .38)' },
  { kind: 'network', title: 'Transport network', text: 'Connect with transport providers.', glow: 'rgb(25 229 196 / .42)' },
  { kind: 'dashboard', title: 'Request review', text: 'Our team reviews your requirements.', glow: 'rgb(90 155 255 / .42)' },
  { kind: 'phones', title: 'Dedicated apps', text: 'Separate apps for customers and drivers.', glow: 'rgb(25 229 196 / .42)' },
  { kind: 'receipt', title: 'Booking reference', text: 'Get a reference once your request is accepted.', glow: 'rgb(255 173 50 / .36)' },
]

export function WhyChooseUs() {
  return (
    <section id="why" data-stage aria-labelledby="why-title" className="relative py-[clamp(64px,7vw,130px)]">
      <div className="wrap max-w-[1640px]">
        <Reveal className="text-center">
          <h2 id="why-title" className="on-scene text-[clamp(2rem,1rem+3.6vw,4.4rem)]">
            Why choose <span className="text-turquoise">TRANSLINK CARGO?</span>
          </h2>
        </Reveal>
        <ul className="mt-[clamp(26px,2.8vw,52px)] grid gap-[clamp(14px,1.35vw,24px)] sm:grid-cols-2 lg:grid-cols-3">
          {cards.map((c, i) => (
            <Reveal as="li" key={c.kind} delay={(i % 3) * 0.11} className="h-full">
              <Tilt max={7} className="panel group relative h-full overflow-hidden rounded-[clamp(18px,1.5vw,26px)] px-[clamp(18px,1.9vw,34px)] pt-3 pb-[clamp(18px,1.55vw,28px)]">
                <span aria-hidden className="absolute inset-x-0 top-0 h-[68%] transition-opacity duration-500 group-hover:opacity-100 opacity-80" style={{ background: `radial-gradient(58% 62% at 50% 56%, ${c.glow}, transparent)` }} />
                <WhyObject kind={c.kind} />
                <h3 className="relative mt-2 text-[clamp(1.32rem,1rem+0.92vw,2rem)]">{c.title}</h3>
                <p className="relative mt-1.5 text-[clamp(1rem,0.82rem+0.38vw,1.24rem)] leading-snug tracking-[-0.012em] text-body">{c.text}</p>
              </Tilt>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  )
}

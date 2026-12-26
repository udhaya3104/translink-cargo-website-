import Link from 'next/link'
import { EmptyIcon, ExportIcon, Go, ImportIcon } from '@/components/ui/icons'
import { Reveal } from '@/components/ui/Reveal'

const features = [
  { label: 'Import', Icon: ImportIcon, color: '#19e5c4' },
  { label: 'Export', Icon: ExportIcon, color: '#ff8a3c' },
  { label: 'Empty Container', Icon: EmptyIcon, color: '#7db0ff' },
]

/** Copy on one side; the containers of the 3D background build the brand mark on the other. */
export function AboutPlatform() {
  return (
    <section id="about" data-stage aria-labelledby="about-title" className="relative flex items-start max-lg:pb-[52svh] lg:min-h-[108svh] lg:items-center">
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-[1] bg-[linear-gradient(90deg,rgb(3_19_38/.8),rgb(3_19_38/.42)_38%,transparent_60%)] max-lg:bg-[linear-gradient(0deg,transparent_38svh,rgb(3_19_38/.62)_54svh,rgb(3_19_38/.78))]" />
      <div className="wrap py-14">
        <Reveal dir="left" className="lg:max-w-[46%]">
          <p className="eyebrow flex items-center gap-4 text-mint">
            <span className="h-[5px] w-[clamp(36px,4.6vw,78px)] rounded-full bg-turquoise" aria-hidden />
            About TRANSLINK CARGO
          </p>
          <h2 id="about-title" className="mt-6 text-[clamp(2.35rem,1.1rem+3.45vw,4.8rem)] leading-[1.1]">
            Your cargo.
            <span className="block text-turquoise">One connection.</span>
          </h2>
          <p className="lede mt-6 max-w-[30em] text-white/92">Every container journey starts with a request. TRANSLINK CARGO connects cargo owners with transporters for import, export and empty container movements.</p>
          <ul className="mt-8 flex flex-wrap items-center gap-3">
            {features.map(({ label, Icon, color }) => (
              <li key={label} className="panel flex items-center gap-3 rounded-2xl px-4 py-3 font-display text-[1.02rem] font-semibold">
                <span style={{ color }}>
                  <Icon className="h-8 w-auto" />
                </span>
                {label}
              </li>
            ))}
          </ul>
          <Link href="/about" className="btn btn-bright mt-9 lg:!min-h-[60px] lg:!px-8 lg:!text-[1.2rem]">
            Explore TRANSLINK CARGO <Go />
          </Link>
        </Reveal>
      </div>
    </section>
  )
}

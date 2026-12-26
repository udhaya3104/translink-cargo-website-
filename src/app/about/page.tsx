import Link from 'next/link'
import { BookButton } from '@/components/booking/BookButton'
import { BookingBanner } from '@/components/home/BookingBanner'
import { WhyChooseUs } from '@/components/home/WhyChooseUs'
import { Ticks } from '@/components/pages/blocks'
import { World } from '@/components/pages/World'
import { glass, WorldHero, WorldPanel, WorldRow } from '@/components/pages/worldBlocks'
import { Go } from '@/components/ui/icons'
import { Reveal } from '@/components/ui/Reveal'
import { Tilt } from '@/components/ui/Tilt'
import { movements } from '@/content/movements'
import { pageMeta } from '@/lib/seo'

export const metadata = pageMeta('/about', 'About Us', 'TRANSLINK CARGO connects cargo owners with transport providers for import, export and empty container movements.')

export default function Page() {
  return (
    <>
      <World kind="about">
        <WorldHero eyebrow="About TRANSLINK CARGO" title={<>Your cargo. <span className="block text-turquoise">One connection.</span></>} text="Every container journey starts with a request. TRANSLINK CARGO connects cargo owners with transporters for import, export and empty container movements.">
          <BookButton source="about" />
          <Link href="/how-it-works" className="btn btn-ghost">
            How it works
          </Link>
        </WorldHero>
        <WorldRow id="movements" title="Three kinds of container movement" intro="Most container road trips fall into one of three patterns. Each one starts from its own booking path.">
          <ul className="grid gap-5 lg:grid-cols-3">
            {movements.map((m, i) => (
              <Reveal as="li" key={m.id} delay={i * 0.12}>
                <Tilt max={6}>
                  <Link href={`/services/${m.id}`} className={`group block overflow-hidden ${glass}`}>
                    <span className="block overflow-hidden">
                      <img src={`${m.poster}-720.webp`} alt="" width={720} height={377} loading="lazy" className="aspect-[720/340] w-full object-cover transition-transform duration-700 group-hover:scale-[1.06]" />
                    </span>
                    <span className="block h-1" style={{ background: m.accent, boxShadow: `0 0 30px 2px ${m.accent}` }} />
                    <span className="block p-6 pt-5">
                      <strong className="block font-display text-[1.6rem] font-extrabold tracking-[-0.03em]">{m.title}</strong>
                      <span className="mt-1 block text-white/88">{m.description}</span>
                      <span className="link-line mt-2 font-display font-bold text-turquoise">
                        See the service <Go />
                      </span>
                    </span>
                  </Link>
                </Tilt>
              </Reveal>
            ))}
          </ul>
        </WorldRow>
        <WorldPanel id="plain" wide title="What you can expect from us" intro="We keep the wording simple, so you always know where your request stands.">
          <Ticks items={['A reference number appears only after our booking system has accepted your request.', 'A request is reviewed before any vehicle is assigned.', 'Route and container availability is confirmed for each enquiry.', 'Your contact details are used to review and answer your request.']} />
        </WorldPanel>
        <WhyChooseUs />
      </World>
      <BookingBanner appsHref="/download" />
    </>
  )
}

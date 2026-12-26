import { AppLinks } from '@/components/home/AppLinks'
import { Ticks } from '@/components/pages/blocks'
import { World } from '@/components/pages/World'
import { Reveal } from '@/components/ui/Reveal'
import { pageMeta } from '@/lib/seo'

export const metadata = pageMeta('/download', 'Customer App & Driver App', 'The TRANSLINK CARGO Customer App for container transport requests and the Driver App for driver registration.')

const apps = [
  { id: 'customer-app', app: 'customer', img: 'phone2-3d', title: 'Customer App', text: 'Request container transport from your phone.', points: ['Import and export requests', 'Pickup and delivery locations', 'Container size selection', 'Request reference'], bg: 'bg-[radial-gradient(80%_100%_at_100%_0%,rgb(11_90_99/.92),rgb(4_24_43/.92)_65%)]' },
  { id: 'driver-app', app: 'driver', img: 'phone-3d', title: 'Driver App', text: 'Register for eligible job opportunities.', points: ['Driver and transporter registration', 'Vehicle details', 'Verification before offers', 'Eligible job offers'], bg: 'bg-[radial-gradient(80%_100%_at_0%_0%,rgb(18_59_107/.92),rgb(4_24_43/.92)_65%)]' },
] as const

export default function Page() {
  return (
    <World kind="calm">
      <section data-stage aria-labelledby="page-title" className="relative pb-[clamp(36px,4vw,80px)]">
      <div aria-hidden className="shade-top" />
      <div className="wrap pt-[clamp(40px,4.6vw,88px)] text-center">
        <h1 id="page-title" className="on-scene text-[clamp(2.2rem,1.2rem+3.4vw,4.5rem)]">
          Two apps. <span className="text-turquoise max-sm:block">One transport network.</span>
        </h1>
        <p className="lede on-scene mx-auto mt-4 max-w-[38em] text-white/85">Store buttons appear here as soon as an app is officially released. Until then, please book on this website.</p>
      </div>
      <div className="wrap mt-[clamp(28px,3.4vw,60px)] grid gap-6 lg:grid-cols-2">
        {apps.map((a, i) => (
          <Reveal key={a.id} delay={i * 0.12} amount={0.15} className="h-full">
            <article id={a.id} aria-labelledby={`${a.id}-t`} className={`relative grid h-full scroll-mt-24 grid-cols-[1fr_auto] items-center gap-4 overflow-hidden rounded-[30px] border border-white/12 p-[clamp(20px,2.6vw,44px)] ${a.bg}`}>
              <div>
                <h2 id={`${a.id}-t`} className="text-[clamp(1.7rem,1.2rem+1.8vw,2.9rem)]">
                  {a.title}
                </h2>
                <p className="lede mt-2 text-white/88">{a.text}</p>
                <div className="my-6 [&_ul]:!grid-cols-1">
                  <Ticks items={a.points} />
                </div>
                <AppLinks app={a.app} />
              </div>
              <img src={`/art/${a.img}.webp`} alt={`Preview of the ${a.title} on a smartphone`} width={738} height={1483} className="w-[clamp(110px,17vw,250px)] self-end drop-shadow-[0_40px_40px_rgb(0_0_0/0.55)] [animation:floaty_6s_ease-in-out_infinite]" style={{ animationDelay: `${i * -2.4}s` }} />
            </article>
          </Reveal>
        ))}
      </div>
      <p className="wrap mt-6 text-center on-scene text-sm text-white/85">Screens are design previews and may change before release.</p>
      </section>
    </World>
  )
}

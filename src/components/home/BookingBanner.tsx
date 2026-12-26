import { BookButton } from '@/components/booking/BookButton'
import { ScenePlate } from '@/components/plate/ScenePlate'
import { Reveal } from '@/components/ui/Reveal'

export function BookingBanner({ appsHref = '#apps' }: { appsHref?: string }) {
  return (
    <section id="ready" aria-labelledby="ready-title" className="on-dark relative isolate overflow-hidden bg-night text-white">
      <div className="absolute inset-x-0 bottom-0 -z-10 h-[clamp(300px,92vw,560px)] max-lg:[mask-image:linear-gradient(180deg,transparent,#000_34%)] lg:inset-0 lg:h-auto">
        <ScenePlate scene="banner" sizes="(min-width:1024px) 100vw, 200vw" pos={[50, 62]} posMobile={[98, 60]} alt="TRANSLINK CARGO container truck driving away from a container port at golden hour" />
        <div className="pointer-events-none absolute inset-0 lg:bg-[linear-gradient(90deg,rgb(3_19_38/0.7),rgb(3_19_38/0.25)_40%,transparent_55%)]" />
      </div>
      <div className="wrap flex flex-col justify-center max-lg:pt-16 max-lg:pb-[clamp(290px,86vw,540px)] lg:h-[max(600px,min(52vw,860px))]">
        <div className="lg:max-w-[52%]">
          <Reveal>
            <h2 id="ready-title" className="text-[clamp(2.35rem,1.1rem+4.7vw,6rem)] leading-[1.03]">
              Ready to move <br />
              your <span className="text-turquoise">container?</span>
            </h2>
          </Reveal>
          <Reveal delay={0.14}>
            <p className="mt-[clamp(14px,1.8vw,30px)] max-w-[16.5em] text-[clamp(1.15rem,0.7rem+1.85vw,2.7rem)] leading-[1.17] text-white/95">Choose import, export or empty container transport.</p>
          </Reveal>
          <Reveal delay={0.26} className="mt-[clamp(22px,2.9vw,50px)] flex flex-wrap gap-3 sm:gap-5">
            <BookButton source="banner" className="!rounded-full lg:!min-h-[clamp(56px,4.8vw,80px)] lg:!px-[2.4vw] lg:!text-[clamp(1.1rem,2vw,2.1rem)]" />
            <a href={appsHref} className="btn btn-ghost !rounded-full !border-turquoise lg:!min-h-[clamp(56px,4.8vw,80px)] lg:!px-[2.2vw] lg:!text-[clamp(1.05rem,1.8vw,1.9rem)]">
              Explore Apps
            </a>
          </Reveal>
        </div>
      </div>
    </section>
  )
}

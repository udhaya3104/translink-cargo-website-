import { AppLinks } from '@/components/home/AppLinks'
import { Sequence, Ticks } from '@/components/pages/blocks'
import { World } from '@/components/pages/World'
import { WorldHero, WorldPanel, WorldRow } from '@/components/pages/worldBlocks'
import { Accordion } from '@/components/ui/Accordion'
import { pageMeta } from '@/lib/seo'

export const metadata = pageMeta('/transporters', 'For Drivers & Transporters', 'Transport companies, fleet owners, truck owners and drivers can register for eligible container transport opportunities.')

export default function Page() {
  return (
    <World kind="export">
      <WorldHero
        eyebrow="For transporters"
        title={
          <>
            Find eligible <span className="text-turquoise">booking opportunities</span>
          </>
        }
        text="Registration for transport companies, fleet owners, truck owners and drivers happens in the TRANSLINK CARGO Driver App."
      >
        <AppLinks app="driver" />
        <a href="#join" className="btn btn-ghost">
          How joining works
        </a>
      </WorldHero>
      <WorldPanel id="who-joins" side="right" accent="#ff8a3c" title="Who can register">
        <Ticks items={['Transport companies', 'Fleet owners', 'Truck owners', 'Drivers']} />
      </WorldPanel>
      <WorldRow id="join" title="How joining works" intro="Registration does not guarantee jobs. Opportunities depend on verification and availability.">
        <Sequence
          items={[
            { title: 'Get the Driver App', text: 'Install it from the official store once it is released.' },
            { title: 'Register', text: 'Add your details and the vehicles you operate.' },
            { title: 'Verification', text: 'Your registration is checked before any offers are shown.' },
            { title: 'Receive offers', text: 'Eligible opportunities appear in the app. You choose which to accept.' },
          ]}
        />
      </WorldRow>
      <WorldPanel id="join-faq" wide accent="#ff8a3c" title="Before you register">
        <Accordion
          items={[
            { q: 'Is the Driver App available now?', a: 'If you see store buttons on this page, it is available there. Otherwise it is marked Coming Soon. Please install it only from the links on this website.' },
            { q: 'Will I get jobs right after registering?', a: 'Not necessarily. Booking opportunities depend on verification, your vehicle and what is available on your routes.' },
            { q: 'I also want to move my own cargo. What should I do?', a: 'Use Book Container on this website to send an import or export request.' },
          ]}
        />
      </WorldPanel>
    </World>
  )
}

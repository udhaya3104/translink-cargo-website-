import { BookingBanner } from '@/components/home/BookingBanner'
import { HowItWorks } from '@/components/home/HowItWorks'
import { Sequence } from '@/components/pages/blocks'
import { World } from '@/components/pages/World'
import { WorldPanel, WorldRow } from '@/components/pages/worldBlocks'
import { Accordion } from '@/components/ui/Accordion'
import { faqs } from '@/content/faq'
import { pageMeta } from '@/lib/seo'

export const metadata = pageMeta('/how-it-works', 'How It Works', 'From booking request to container delivery: how a TRANSLINK CARGO request is submitted, reviewed, offered and moved.')

const stages = [
  { title: 'Request received', text: 'Our booking system has accepted your details and issued a reference. No vehicle is reserved at this point.' },
  { title: 'Under review', text: 'The team checks the route, dates, container size and cargo. They may contact you to complete a detail.' },
  { title: 'Offered to a transporter', text: 'An eligible transporter receives the job offer. Acceptance depends on their vehicle and schedule.' },
  { title: 'Assigned', text: 'A vehicle and driver are confirmed to you separately. Pickup and delivery follow the agreed schedule.' },
]

export default function Page() {
  return (
    <>
      <HowItWorks heading="h1" />
      <World kind="calm" lazy>
        <WorldRow id="stages" title="What each stage means">
          <Sequence items={stages} />
        </WorldRow>
        <WorldPanel id="how-faq" side="right" wide title="Common questions">
          <Accordion items={faqs.slice(0, 4)} />
        </WorldPanel>
      </World>
      <BookingBanner appsHref="/download" />
    </>
  )
}

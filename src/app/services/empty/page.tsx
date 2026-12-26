import { Ticks } from '@/components/pages/blocks'
import { EmptyPortalButton } from '@/components/pages/EmptyPortalButton'
import { World } from '@/components/pages/World'
import { WorldHero, WorldPanel } from '@/components/pages/worldBlocks'
import { pageMeta } from '@/lib/seo'

export const metadata = pageMeta('/services/empty', 'Empty Container Movement', 'Empty container pickup and repositioning is booked on a separate, designated external portal.')

export default function Page() {
  return (
    <World kind="empty">
      <WorldHero eyebrow="Empty container" title="Empty pickup or repositioning" text="Empty container movements are booked on a separate external portal. TRANSLINK CARGO passes you on to it and does not keep a copy of the request.">
        <EmptyPortalButton />
      </WorldHero>
      <WorldPanel id="empty-know" wide accent="#5b9bff" title="Before you continue" intro="The portal opens in a new tab and has its own forms, terms and privacy policy.">
        <Ticks items={['Nothing you typed on TRANSLINK CARGO is sent to the portal.', 'Your reference for an empty movement comes from the portal, not from TRANSLINK CARGO.', 'Questions about an empty booking go to the portal operator.', 'For loaded import or export containers, use the booking form on this website.']} />
      </WorldPanel>
    </World>
  )
}

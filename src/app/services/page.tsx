import Link from 'next/link'
import { BookButton } from '@/components/booking/BookButton'
import { BookingBanner } from '@/components/home/BookingBanner'
import { ContainerExplorer } from '@/components/home/ContainerExplorer'
import { World } from '@/components/pages/World'
import { WorldHero, WorldPanel } from '@/components/pages/worldBlocks'
import { Go } from '@/components/ui/icons'
import { movements } from '@/content/movements'
import { pageMeta } from '@/lib/seo'

export const metadata = pageMeta('/services', 'Container Transport Services', 'Import, export and empty container road transport requests in one place.')

export default function Page() {
  return (
    <>
      <World kind="services">
        <WorldHero eyebrow="Services" title="Container transport, by movement" text="Pick the direction your container is travelling. Each service has its own short request form.">
          <BookButton source="services" />
        </WorldHero>
        {movements.map((m, i) => (
          <WorldPanel key={m.id} id={m.id} side={i % 2 ? 'right' : 'left'} accent={m.accent} title={m.title} intro={m.description}>
            <div className="flex flex-wrap gap-3">
              <Link href={`/services/${m.id}`} className="btn btn-bright">
                {m.id === 'empty' ? 'Empty container details' : `${m.title} details`} <Go />
              </Link>
              {m.id !== 'empty' && (
                <Link href={m.href} className="btn btn-ghost">
                  {m.action}
                </Link>
              )}
            </div>
          </WorldPanel>
        ))}
      </World>
      <ContainerExplorer />
      <BookingBanner appsHref="/download" />
    </>
  )
}

import Link from 'next/link'
import { ContainerExplorer } from '@/components/home/ContainerExplorer'
import { Accordion } from '@/components/ui/Accordion'
import { Go } from '@/components/ui/icons'
import { serviceDetails } from '@/content/services'
import { Sequence, Ticks } from './blocks'
import { World } from './World'
import { WorldHero, WorldPanel, WorldRow } from './worldBlocks'

export function ServicePage({ kind }: { kind: keyof typeof serviceDetails }) {
  const s = serviceDetails[kind]
  const cta = (
    <Link href={`/book/${kind}`} className="btn btn-bright">
      Book {s.name} <Go />
    </Link>
  )
  return (
    <>
      <World kind={kind}>
        <WorldHero eyebrow={s.eyebrow} title={s.title} text={s.text}>
          {cta}
          <Link href="/services" className="btn btn-ghost">
            All services
          </Link>
        </WorldHero>
        <WorldPanel id="have" side="right" wide accent={s.accent} title="Have these details ready" intro="The form takes a few minutes. You can review and edit everything before you submit.">
          <Ticks items={s.have} />
        </WorldPanel>
        <WorldRow id="flow" title="What happens to your request">
          <Sequence items={s.flow} />
        </WorldRow>
        <WorldPanel id="questions" wide accent={s.accent} title="Good to know">
          <Accordion items={s.faq} />
          <div className="mt-7">{cta}</div>
        </WorldPanel>
      </World>
      <ContainerExplorer />
    </>
  )
}

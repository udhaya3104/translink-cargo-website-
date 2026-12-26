import { Tick } from '@/components/ui/icons'
import { Reveal } from '@/components/ui/Reveal'

export function Ticks({ items }: { items: readonly string[] }) {
  return (
    <ul className="grid gap-3.5 sm:grid-cols-2">
      {items.map((t, i) => (
        <Reveal as="li" key={t} delay={(i % 4) * 0.08} className="flex items-start gap-3 text-[1.06rem] leading-snug">
          <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-turquoise text-midnight [&_svg]:size-3.5">
            <Tick />
          </span>
          {t}
        </Reveal>
      ))}
    </ul>
  )
}

/** Numbered only where the order matters. */
export function Sequence({ items }: { items: readonly { title: string; text: string }[] }) {
  return (
    <ol className="grid gap-[clamp(14px,1.6vw,26px)] md:grid-cols-2 lg:grid-cols-4">
      {items.map((s, i) => (
        <Reveal as="li" key={s.title} delay={i * 0.1} className="panel relative rounded-[22px] p-6">
          <span className="grid size-12 place-items-center rounded-full bg-turquoise font-display text-[1.05rem] font-extrabold text-midnight shadow-[0_0_30px_-6px_#19e5c4]">{i + 1}</span>
          <h3 className="mt-5 text-[1.35rem]">{s.title}</h3>
          <p className="mt-2 leading-snug text-white/85">{s.text}</p>
        </Reveal>
      ))}
    </ol>
  )
}

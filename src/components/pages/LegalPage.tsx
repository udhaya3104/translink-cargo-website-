import type { ReactNode } from 'react'
import { World } from './World'

export function LegalPage({ title, sections }: { title: string; sections: { h: string; p: ReactNode[] }[] }) {
  return (
    <World kind="calm">
      <article data-stage className="relative py-[clamp(40px,5vw,96px)]">
        <div className="wrap">
          <div className="panel mx-auto max-w-[980px] rounded-[clamp(22px,1.8vw,30px)] p-[clamp(22px,4vw,64px)]">
        <h1 className="text-[clamp(2.1rem,1.3rem+2.6vw,3.7rem)]">{title}</h1>
        <p className="mt-5 rounded-2xl border border-amber/50 bg-[#14303a] px-5 py-4">
          <strong className="font-display">Draft for approval.</strong> This text describes how the website works today. It still needs review and approval by TRANSLINK CARGO before it takes effect.
        </p>
        {sections.map((s) => (
          <section key={s.h} className="mt-10">
            <h2 className="text-[1.6rem]">{s.h}</h2>
            {s.p.map((p, i) => (
              <p key={i} className="lede mt-3 text-body">
                {p}
              </p>
            ))}
          </section>
        ))}
          </div>
        </div>
      </article>
    </World>
  )
}

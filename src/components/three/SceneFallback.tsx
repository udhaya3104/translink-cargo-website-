/** Pre-rendered stills of the same models: shown before 3D loads, or instead of it. */
const stills = {
  container: { src: '/art/teal40-3d.webp', w: 1100, h: 448, cls: 'w-[82%]' },
  question: { src: '/art/q-3d.webp', w: 994, h: 1247, cls: 'h-full w-auto' },
} as const

export function SceneFallback({ kind }: { kind: keyof typeof stills | 'phones' }) {
  if (kind === 'phones')
    return (
      <div className="flex size-full items-center justify-center gap-[2%]" aria-hidden>
        <img src="/art/phone2-3d.webp" alt="" width={738} height={1483} loading="lazy" className="h-[94%] w-auto" />
        <img src="/art/phone-3d.webp" alt="" width={738} height={1483} loading="lazy" className="h-[94%] w-auto" />
      </div>
    )
  const s = stills[kind]
  return (
    <div className="grid size-full place-items-center" aria-hidden>
      <img src={s.src} alt="" width={s.w} height={s.h} loading="lazy" className={`${s.cls} max-h-full object-contain`} />
    </div>
  )
}

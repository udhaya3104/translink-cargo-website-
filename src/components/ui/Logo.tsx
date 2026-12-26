import { useId } from 'react'

const ramp = (id: string, x1: number, y1: number, x2: number, y2: number, stops: string[]) => (
  <linearGradient id={id} gradientUnits="userSpaceOnUse" x1={x1} y1={y1} x2={x2} y2={y2}>
    {stops.map((c, i) => (
      <stop key={i} offset={i / (stops.length - 1)} stopColor={c} />
    ))}
  </linearGradient>
)

/**
 * App-style brand icon: the folded-ribbon "T" from the references, modelled with
 * thickness, a fold shadow and an edge highlight, on a dark glass tile.
 * Gradient ids are unique per instance because the logo appears several times on a page.
 */
export function Mark({ className = '' }: { className?: string }) {
  const id = useId().replace(/[^\w-]/g, '')
  const u = (n: string) => `url(#${id}${n})`
  return (
    <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`${id}bg`} x1=".1" y1="0" x2=".85" y2="1">
          <stop offset="0" stopColor="#125571" />
          <stop offset=".45" stopColor="#07263f" />
          <stop offset="1" stopColor="#020f1f" />
        </linearGradient>
        <radialGradient id={`${id}glow`} cx=".5" cy="1.04" r=".78">
          <stop offset="0" stopColor="#19e5c4" stopOpacity=".8" />
          <stop offset="1" stopColor="#19e5c4" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}rim`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#a8fff0" />
          <stop offset=".35" stopColor="#19e5c4" stopOpacity=".3" />
          <stop offset=".68" stopColor="#19e5c4" stopOpacity=".12" />
          <stop offset="1" stopColor="#ffb648" />
        </linearGradient>
        <linearGradient id={`${id}gloss`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity=".2" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${id}shine`}>
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset=".5" stopColor="#fff" stopOpacity=".55" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${id}edge`}>
          <stop offset="0" stopColor="#fff" />
          <stop offset=".7" stopColor="#fff" stopOpacity=".35" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        {ramp(`${id}bar`, 10, 20, 118, 78, ['#b6fff0', '#3df5d9', '#0fc6b2'])}
        {ramp(`${id}facet`, 20, 8, 176, 8, ['#edfffc', '#6bf9e4'])}
        {ramp(`${id}fold`, 122, 34, 66, 92, ['#0eaea0', '#08727c'])}
        {ramp(`${id}stem`, 70, 60, 112, 168, ['#6af9e4', '#1ad1bb', '#0a96a0'])}
        {ramp(`${id}side`, 60, 90, 60, 176, ['#0a7d83', '#075a69'])}
        {ramp(`${id}turn`, 176, 6, 130, 70, ['#25e6cf', '#0a919b'])}
        <clipPath id={`${id}clip`}>
          <rect x="2" y="2" width="116" height="116" rx="32" />
        </clipPath>
      </defs>
      <g clipPath={u('clip')}>
        <rect width="120" height="120" fill={u('bg')} />
        <rect width="120" height="120" fill={u('glow')} />
        <path d="M0 0H120V42C86 57 34 57 0 42Z" fill={u('gloss')} />
        <g transform="translate(13.6 15.2) scale(.505)">
          <path d="M56 74 66 82V178L56 168Z" fill={u('side')} />
          <path d="M66 82 128 46V146L66 178Z" fill={u('stem')} />
          <path d="M178 6V48L128 70V38Z" fill={u('turn')} />
          <path d="M66 82 128 46V78Z" fill={u('fold')} />
          <path d="M6 94 56 72 66 82 16 104ZM56 72 128 38V46L66 82Z" fill="#06505e" />
          <path d="M6 28 178 6 128 38 56 72 6 94Z" fill={u('bar')} />
          <path d="M6 28 178 6 70 50 6 60Z" fill={u('facet')} opacity=".92" />
          <path d="M7 29.5 176 7.5" stroke={u('edge')} strokeWidth="3" strokeLinecap="round" />
          <path d="M67.5 84 127 49.5" stroke="#fff" strokeOpacity=".4" strokeWidth="1.8" />
        </g>
        <rect className="logo-shine" x="-46" y="-20" width="40" height="160" fill={u('shine')} />
      </g>
      <rect x="3.2" y="3.2" width="113.6" height="113.6" rx="30.8" fill="none" stroke={u('rim')} strokeWidth="2.4" />
    </svg>
  )
}

export function Logo({ dark = false, className = '' }: { dark?: boolean; className?: string }) {
  return (
    <span className={`group/logo inline-flex items-center gap-[0.3em] font-display text-[1.92rem] leading-none font-extrabold tracking-[-0.045em] ${dark ? 'text-white' : 'text-ink'} ${className}`}>
      <span className="logo-tile">
        <Mark className="block h-[1.56em] w-auto" />
      </span>
      <span className="text-[0.74em] tracking-[-0.018em] whitespace-nowrap [-webkit-text-stroke:0.012em_currentColor]">
        TRANSLINK <span className={dark ? 'text-turquoise' : 'text-teal'}>CARGO</span>
      </span>
    </span>
  )
}

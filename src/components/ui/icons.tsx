import type { SVGProps } from 'react'

const base = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true } as const

export const Go = (p: SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 22 16" width="20" height="15" {...base} strokeWidth={2.3} {...p} className={`i-go ${p.className ?? ''}`}>
    <path d="M2 8h18M13.5 1.8 20 8l-6.5 6.2" />
  </svg>
)
export const Out = (p: SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 16 16" width="15" height="15" {...base} strokeWidth={2.1} {...p} className={`i-out ${p.className ?? ''}`}>
    <path d="M3 13 13 3M5.5 3H13v7.5" />
  </svg>
)
/** Suspended container */
export const ImportIcon = (p: SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 48 52" {...base} {...p}>
    <path d="M24 2.500v5M24 7.500a3.2 3.2 0 1 0 3.2 3.200M24 14 7 24h34L24 14ZM4 24h40v24H4zM11 30v12M17.5 30v12M24 30v12M30.5 30v12M37 30v12" />
  </svg>
)
/** Vessel */
export const ExportIcon = (p: SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 52 48" {...base} {...p}>
    <path d="M6 32h40l-5.5 9.500H11.500L6 32ZM10 32v-9h30v9M16 23v-8h20v8M20 15V9h9v6M25 23v9M17.5 23v9M32.5 23v9M26 15v8M2 45c3 0 3-2 6-2s3 2 6 2 3-2 6-2 3 2 6 2 3-2 6-2 3 2 6 2 3-2 6-2 3 2 6 2" />
  </svg>
)
export const EmptyIcon = (p: SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 52 34" {...base} {...p}>
    <path d="M2 3h48v28H2zM9 9.500v15M15.8 9.500v15M22.6 9.500v15M29.4 9.500v15M36.2 9.500v15M43 9.500v15" />
  </svg>
)
export const TruckIcon = (p: SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 32 24" width="32" height="24" {...base} {...p}>
    <path d="M2 4h17v13H11.500M5 17H2V4M19 8.500h6l5 5V17h-2.500M19 17h3" />
    <circle cx="8" cy="18" r="3" />
    <circle cx="24.5" cy="18" r="3" />
  </svg>
)
export const RouteIcon = (p: SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 58 42" width="58" height="42" {...base} {...p}>
    <path d="M9 40S2 31.5 2 26.500a7 7 0 0 1 14 0C16 31.5 9 40 9 40Z" />
    <circle cx="9" cy="26.5" r="2.4" />
    <path d="M49 23s-7-8.5-7-13.500a7 7 0 0 1 14 0C56 14.5 49 23 49 23Z" />
    <circle cx="49" cy="9.5" r="2.4" />
    <path d="M15 39.500c8 .5 9-4 12-8.500s7-1 11-3.500c3.5-2.2 5-2.5 9-3" strokeDasharray="2.5 4.5" />
  </svg>
)
export const DownloadIcon = (p: SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 26 24" width="25" height="23" {...base} strokeWidth={2} {...p}>
    <path d="M13 2v13M7.5 10 13 15.5 18.5 10M2 16.500V22h22v-5.5" />
  </svg>
)
export const Tick = (p: SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 14 11" width="13" height="10" {...base} strokeWidth={2.6} {...p}>
    <path d="m1.5 5.5 3.7 3.800L12.5 1.5" />
  </svg>
)

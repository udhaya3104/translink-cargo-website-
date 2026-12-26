export type MovementId = 'import' | 'export' | 'empty'

export interface Movement {
  id: MovementId
  title: string
  short: string
  description: string
  action: string
  href: string
  bg: string
  /** Service colour on dark backgrounds. */
  accent: string
  poster: string
  posterAlt: string
}

/** /go/empty is a server route that only ever redirects to the approved portal. */
export const movements: Movement[] = [
  {
    id: 'import',
    title: 'Import',
    short: 'Port to warehouse',
    description: 'Move a loaded container from the port or terminal to your delivery location.',
    action: 'Book Import',
    href: '/book/import',
    bg: '#d9f4ee',
    accent: '#19e5c4',
    poster: '/art/card-import-poster',
    posterAlt: 'Port crane lifting a teal shipping container over a quayside stacked with containers',
  },
  {
    id: 'export',
    title: 'Export',
    short: 'Warehouse to port',
    description: 'Move a loaded container from your warehouse or stuffing point to the port.',
    action: 'Book Export',
    href: '/book/export',
    bg: '#fdebe2',
    accent: '#ff7a24',
    poster: '/art/card-export-poster',
    posterAlt: 'White truck with an orange container leaving a warehouse loading bay',
  },
  {
    id: 'empty',
    title: 'Empty Container',
    short: 'Pickup or repositioning',
    description: 'Arrange empty pickup, drop or repositioning on the designated external portal.',
    action: 'Book Empty',
    href: '/go/empty',
    bg: '#dfe9ff',
    accent: '#5b9bff',
    poster: '/art/card-empty-poster',
    posterAlt: 'Blue shipping container with its doors open, showing the empty interior',
  },
]

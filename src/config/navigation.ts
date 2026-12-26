export interface NavItem {
  label: string
  href: string
  external?: boolean
}

export const services: (NavItem & { note: string })[] = [
  { label: 'Import Container', href: '/services/import', note: 'Port to warehouse' },
  { label: 'Export Container', href: '/services/export', note: 'Warehouse to port' },
  { label: 'Empty Container', href: '/services/empty', note: 'Pickup or repositioning' },
]

export const mainNav: (NavItem & { children?: typeof services })[] = [
  { label: 'Home', href: '/' },
  { label: 'Services', href: '/services', children: services },
  { label: 'How It Works', href: '/how-it-works' },
  { label: 'About Us', href: '/about' },
  { label: 'Contact', href: '/contact' },
]

export const footerNav: { title: string; items: NavItem[] }[] = [
  {
    title: 'Company',
    items: [
      { label: 'About Us', href: '/about' },
      { label: 'How It Works', href: '/how-it-works' },
      { label: 'For Transporters', href: '/transporters' },
    ],
  },
  {
    title: 'Services',
    items: [
      { label: 'Import', href: '/services/import' },
      { label: 'Export', href: '/services/export' },
      { label: 'Empty Container', href: '/services/empty', external: true },
    ],
  },
  {
    title: 'Apps',
    items: [
      { label: 'Customer App', href: '/download#customer-app' },
      { label: 'Driver App', href: '/download#driver-app' },
    ],
  },
  {
    title: 'Support',
    items: [
      { label: 'FAQs', href: '/faq' },
      { label: 'Contact Us', href: '/contact' },
    ],
  },
]

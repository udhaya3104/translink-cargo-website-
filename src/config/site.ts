export const site = {
  name: 'TRANSLINK CARGO',
  title: 'TRANSLINK CARGO | Container Transport Booking for Import, Export & Empty Containers',
  description:
    'Request import, export and empty container transportation through TRANSLINK CARGO, connecting cargo customers with transport providers.',
  /** Set NEXT_PUBLIC_SITE_URL once the official domain is confirmed. */
  url: (process.env.NEXT_PUBLIC_SITE_URL || '').replace(/\/$/, ''),
  locale: 'en_IN',
} as const

export const hasOfficialDomain = /^https:\/\//.test(site.url)

export interface AppPlatformLinks {
  android: string | null
  ios: string | null
}

/** Safe-to-expose runtime settings returned by GET /api/site-config */
export interface PublicSiteConfig {
  loaded: boolean
  emptyBooking: boolean
  booking: 'live' | 'mock' | 'off'
  bookingEmailRequired: boolean
  contact: boolean
  route: boolean
  apps: { customer: AppPlatformLinks; driver: AppPlatformLinks }
  containerSizes: string[] | null
}

export type ApiFailure = {
  ok: false
  code: 'VALIDATION' | 'RATE_LIMITED' | 'NOT_CONFIGURED' | 'TIMEOUT' | 'REJECTED' | 'UPSTREAM' | 'TOO_LARGE' | 'BAD_REQUEST'
  message: string
  fields?: Record<string, string>
}

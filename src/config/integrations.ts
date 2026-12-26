import 'server-only'

/**
 * Every external destination lives here. Values come from the environment at
 * request time, so a container image can be promoted without rebuilding.
 */
const env = (k: string) => (process.env[k] ?? '').trim()

export function httpsUrl(v: string): string | null {
  try {
    const u = new URL(v)
    return u.protocol === 'https:' && !u.username && !u.password ? u.toString() : null
  } catch {
    return null
  }
}

const storeHosts = { android: ['play.google.com'], ios: ['apps.apple.com'] }
function storeUrl(key: string, platform: keyof typeof storeHosts) {
  const u = httpsUrl(env(key))
  if (!u) return null
  return storeHosts[platform].includes(new URL(u).hostname) ? u : null
}

/** The approved Empty Container portal, or null when it is not configured. */
export const emptyBookingUrl = () => httpsUrl(env('JK_EMPTY_BOOKING_URL'))

export const appLinks = () => ({
  customer: { android: storeUrl('CUSTOMER_ANDROID_URL', 'android'), ios: storeUrl('CUSTOMER_IOS_URL', 'ios') },
  driver: { android: storeUrl('DRIVER_ANDROID_URL', 'android'), ios: storeUrl('DRIVER_IOS_URL', 'ios') },
})

export type CrmMode = 'live' | 'mock' | 'off'

export function crmConfig() {
  const base = env('CRM_API_BASE_URL').replace(/\/$/, '')
  const token = env('CRM_API_TOKEN')
  // Simulated acceptance exists for local development only and can never be
  // switched on in a production build.
  const mock = process.env.NODE_ENV !== 'production' && env('CRM_MOCK') === '1'
  const mode: CrmMode = mock ? 'mock' : base ? 'live' : 'off'
  return {
    mode,
    base,
    token,
    bookingPath: env('CRM_BOOKING_ENDPOINT') || '/api/public/enquiry',
    containerTypesPath: env('CRM_CONTAINER_TYPES_ENDPOINT') || '/api/public/masters/container-types',
    timeoutMs: Number(env('CRM_TIMEOUT_MS')) || 12000,
    /** The current CRM intake rejects a request without an e-mail address. */
    emailRequired: env('BOOKING_EMAIL_REQUIRED') !== 'false',
  }
}

/** Approved destinations for contact and route enquiries: https, or a service on this same machine. */
export function enquiryEndpoint(kind: 'contact' | 'route') {
  const v = env(kind === 'contact' ? 'CONTACT_ENQUIRY_ENDPOINT' : 'ROUTE_ENQUIRY_ENDPOINT')
  return httpsUrl(v) ?? (/^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?\//.test(v) ? v : null)
}
export const enquiryToken = () => env('ENQUIRY_API_TOKEN')

/**
 * Provider-neutral analytics layer. Nothing leaves the browser unless a
 * provider is connected AND the visitor has consented. Personal data cannot be
 * attached: only the keys below are forwarded, and only short enum-like values.
 */
export type AnalyticsEvent =
  | 'hero_book_click'
  | 'booking_selector_open'
  | 'import_booking_click'
  | 'export_booking_click'
  | 'empty_booking_redirect'
  | 'booking_form_start'
  | 'booking_form_step_complete'
  | 'booking_request_success'
  | 'booking_request_failure'
  | 'customer_app_click'
  | 'driver_app_click'
  | 'transporter_join_click'
  | 'container_type_select'
  | 'route_enquiry_start'
  | 'route_enquiry_success'
  | 'contact_enquiry_success'

const allowed = ['movement', 'size', 'step', 'source', 'platform', 'code'] as const
type Props = Partial<Record<(typeof allowed)[number], string | number>>

declare global {
  interface Window {
    dataLayer?: unknown[]
    __tlkAnalytics?: { enabled: boolean; consent: boolean }
  }
}

export function track(event: AnalyticsEvent, props: Props = {}) {
  if (typeof window === 'undefined') return
  const safe: Record<string, string> = {}
  for (const k of allowed) {
    const v = props[k]
    if (v !== undefined) safe[k] = String(v).slice(0, 24)
  }
  window.dispatchEvent(new CustomEvent('tlk:analytics', { detail: { event, ...safe } }))
  const a = window.__tlkAnalytics
  if (a?.enabled && a.consent) (window.dataLayer ??= []).push({ event, ...safe })
}

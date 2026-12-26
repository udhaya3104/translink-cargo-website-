# CRM and external systems

All settings are read on the server at request time (`src/config/integrations.ts`). The browser only learns whether a feature is available.

## Booking requests

`POST /api/bookings` → checks → `POST {CRM_API_BASE_URL}/api/public/enquiry`

Checks, in order: same origin, JSON, rate limit, 16 KB limit, trap field, full validation (the same rules as the form).

| CRM field | From the form |
| --- | --- |
| `companyName`, `customerName`, `customerPhone`, `customerEmail` | Contact step; phone is sent as `+91…` |
| `pickupLocation`, `dropLocation` | Pickup and delivery |
| `importer` / `exporter` | Company name, when that role is chosen |
| `preferredDate` | Preferred date |
| `lots[0].size`, `lots[0].qty` | Container size (`crmValue` in `src/config/containers.ts`) and quantity |
| `cargoDetails` | Movement type, cargo, weight, address, role, time, references, instructions, web request ID |

Success is shown only for a 2xx answer with `ok: true` and a `bookingNo`.

| Situation | Answer to the visitor |
| --- | --- |
| CRM not configured | 503 `NOT_CONFIGURED` |
| No answer within `CRM_TIMEOUT_MS` | 504 `TIMEOUT`; pressing Submit again joins the first attempt |
| CRM 4xx / 429 / 5xx or no reference | 422 `REJECTED` / 429 `RATE_LIMITED` / 502 `UPSTREAM` |

**Duplicates.** Retries, double clicks and identical details within 30 minutes lead to one CRM booking. This memory is per running instance: run one instance, or move `src/lib/api/dedupe.ts` and the rate limiter to a shared store first.

Logs contain the first 8 characters of the request ID and the status, never personal details.

## Open points in the CRM

1. **Email is mandatory** in the intake, optional in the website brief. The form therefore requires it. After changing the CRM, set `BOOKING_EMAIL_REQUIRED=false`.
2. **No movement type field.** Import/Export is sent as the first line of `cargoDetails`.
3. **No idempotency.** The website sends an `Idempotency-Key` header that the CRM currently ignores.
4. **Rate limit of 10 per minute per IP.** All website bookings arrive from the web server's address and share this limit. Exempt that address or add a token.
5. The intake creates a customer portal account from the email address. The privacy policy needs to cover this.

## Container types

`GET /api/container-types` filters the website list by `GET {base}/api/public/masters/container-types`. If the CRM does not answer, the website list is shown.

## Contact and route enquiries

`POST /api/contact` and `POST /api/route-enquiry` forward JSON to `CONTACT_ENQUIRY_ENDPOINT` / `ROUTE_ENQUIRY_ENDPOINT` (https only). The payload contains `type`, `source`, `requestId` and the form fields. Any 2xx counts as delivered. No such endpoint exists in the CRM yet.

## Empty container

`/go/empty` redirects only to `JK_EMPTY_BOOKING_URL`. Nothing is passed along and no CRM request is made. Without the setting, visitors see a notice.

## Apps

Store buttons appear only for `play.google.com` and `apps.apple.com` addresses; otherwise "Coming Soon".

## Analytics

`src/lib/analytics` emits named events without personal data. Nothing leaves the browser until a provider and a consent dialog are added and `window.__tlkAnalytics = { enabled: true, consent: true }` is set.

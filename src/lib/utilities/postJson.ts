import type { ApiFailure } from '@/types/integration'

const offline: ApiFailure = { ok: false, code: 'UPSTREAM', message: 'We could not reach the server. Check your connection and try again – nothing you typed is lost.' }

/** POST with a client-side limit; always resolves to a typed result. */
export async function postJson<T extends { ok: true }>(url: string, body: object): Promise<T | ApiFailure> {
  try {
    const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: AbortSignal.timeout(25_000) })
    const d = (await r.json().catch(() => null)) as T | ApiFailure | null
    if (d && typeof d === 'object' && 'ok' in d && (r.ok ? d.ok === true : d.ok === false)) return d
    return { ok: false, code: 'UPSTREAM', message: 'Something went wrong on our side. Please try again.' }
  } catch {
    return offline
  }
}

/** Same id for a retry of the same details, a new one once the details change. */
export function requestIds() {
  let last = ''
  let id = ''
  return (payload: object) => {
    const now = JSON.stringify(payload)
    if (now !== last || !id) {
      last = now
      id = newId()
    }
    return id
  }
}
function newId() {
  if (typeof crypto.randomUUID === 'function') return crypto.randomUUID()
  // http:// on a LAN address has no randomUUID
  const b = crypto.getRandomValues(new Uint8Array(16))
  b[6] = (b[6] & 15) | 64
  b[8] = (b[8] & 63) | 128
  const h = Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('')
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`
}

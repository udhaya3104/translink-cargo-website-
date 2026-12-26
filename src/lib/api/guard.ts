import 'server-only'
import { NextResponse } from 'next/server'
import type { ApiFailure } from '@/types/integration'

const MAX_BODY = 16 * 1024
const status: Record<ApiFailure['code'], number> = {
  VALIDATION: 422,
  RATE_LIMITED: 429,
  NOT_CONFIGURED: 503,
  TIMEOUT: 504,
  REJECTED: 422,
  UPSTREAM: 502,
  TOO_LARGE: 413,
  BAD_REQUEST: 400,
}
const noStore = { 'Cache-Control': 'no-store' }

export const fail = (code: ApiFailure['code'], message: string, fields?: Record<string, string>) =>
  NextResponse.json<ApiFailure>({ ok: false, code, message, ...(fields ? { fields } : {}) }, { status: status[code], headers: { ...noStore, ...(code === 'RATE_LIMITED' ? { 'Retry-After': '60' } : {}) } })
export const ok = <T extends object>(body: T, code = 200) => NextResponse.json(body, { status: code, headers: noStore })

function clientIp(req: Request) {
  const h = req.headers
  // Cloudflare sets the first header; the proxy in front of the container sets the others.
  return h.get('cf-connecting-ip') ?? h.get('x-real-ip') ?? h.get('x-forwarded-for')?.split(',').at(-1)?.trim() ?? 'local'
}

const hits = new Map<string, number[]>()
function limited(key: string, max: number, windowMs: number) {
  const now = Date.now()
  if (hits.size > 5000) for (const [k, v] of hits) if ((v.at(-1) ?? 0) < now - windowMs) hits.delete(k)
  const list = (hits.get(key) ?? []).filter((t) => t > now - windowMs)
  list.push(now)
  hits.set(key, list.slice(-max - 1))
  return list.length > max
}

/** Same-origin JSON only, small bodies, a per-visitor rate limit. */
export async function readJson(req: Request, bucket: string, max = 8): Promise<{ body: Record<string, unknown> } | { error: NextResponse }> {
  const origin = req.headers.get('origin')
  if (origin) {
    const host = req.headers.get('x-forwarded-host') ?? req.headers.get('host')
    let same = false
    try {
      same = new URL(origin).host === host
    } catch {}
    if (!same) return { error: fail('BAD_REQUEST', 'This request came from another website.') }
  }
  if (!req.headers.get('content-type')?.startsWith('application/json')) return { error: fail('BAD_REQUEST', 'Send the request as JSON.') }
  if (limited(`${bucket}:${clientIp(req)}`, Number(process.env.RATE_LIMIT_PER_MINUTE) || max, 60_000)) return { error: fail('RATE_LIMITED', 'Too many attempts. Please wait a minute and try again.') }
  if (Number(req.headers.get('content-length') ?? 0) > MAX_BODY) return { error: fail('TOO_LARGE', 'The request is too large.') }

  const reader = req.body?.getReader()
  const parts: Uint8Array[] = []
  let size = 0
  while (reader) {
    const { done, value } = await reader.read()
    if (done) break
    size += value.byteLength
    if (size > MAX_BODY) {
      await reader.cancel()
      return { error: fail('TOO_LARGE', 'The request is too large.') }
    }
    parts.push(value)
  }
  try {
    const body: unknown = JSON.parse(Buffer.concat(parts).toString('utf8'))
    if (body && typeof body === 'object' && !Array.isArray(body)) return { body: body as Record<string, unknown> }
  } catch {}
  return { error: fail('BAD_REQUEST', 'The request could not be read.') }
}

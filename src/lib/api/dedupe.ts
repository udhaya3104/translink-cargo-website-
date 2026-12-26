import 'server-only'

const KEEP = 30 * 60_000
const store = new Map<string, { at: number; job: Promise<unknown> }>()

export const PENDING = Symbol('pending')

/**
 * Runs `job` once per key. A second submission with the same key joins the
 * first one, even if the visitor's own request already timed out, so a retry can
 * never create a second booking. A job that fails is forgotten and may be retried.
 *
 * In-memory: correct for one app instance. Use a shared store before scaling out.
 */
export async function once<T>(keys: string[], waitMs: number, job: () => Promise<{ keep: boolean; value: T }>): Promise<T | typeof PENDING> {
  const now = Date.now()
  for (const [k, v] of store) if (v.at < now - KEEP) store.delete(k)
  let run = keys.map((k) => store.get(k)?.job).find(Boolean) as Promise<{ keep: boolean; value: T }> | undefined
  if (!run) {
    run = job()
    for (const k of keys) store.set(k, { at: now, job: run })
    const drop = () => keys.forEach((k) => store.delete(k))
    run.then((r) => !r.keep && drop(), drop)
  }
  let timer: ReturnType<typeof setTimeout> | undefined
  const late = new Promise<typeof PENDING>((r) => (timer = setTimeout(() => r(PENDING), waitMs)))
  try {
    const r = await Promise.race([run, late])
    return r === PENDING ? PENDING : (r as { value: T }).value
  } finally {
    clearTimeout(timer)
  }
}

import 'server-only'
import { containerOptions } from '@/config/containers'
import { crmConfig } from '@/config/integrations'

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '')
/** Maps a CRM container master name such as "40' HC" or "20ft" to a website size id. */
export function matchSize(name: string): string | null {
  const n = norm(name)
  if (/^45/.test(n)) return '45ft'
  if (/^40/.test(n)) return /hc|hq|highcube/.test(n) ? '40hc' : '40ft'
  if (/^20/.test(n)) return '20ft'
  return null
}

/** Approved sizes from the CRM master; null (design list) when the CRM is not reachable. */
export async function fetchContainerSizes(): Promise<string[] | null> {
  const c = crmConfig()
  if (c.mode !== 'live') return null
  try {
    const r = await fetch(`${c.base}${c.containerTypesPath}`, {
      headers: c.token ? { Authorization: `Bearer ${c.token}` } : {},
      signal: AbortSignal.timeout(4000),
      next: { revalidate: 300 },
    })
    if (!r.ok) return null
    const rows: unknown = await r.json()
    if (!Array.isArray(rows)) return null
    const found = new Set(rows.map((x) => matchSize(String((x as { name?: unknown })?.name ?? ''))).filter(Boolean))
    const ids = containerOptions.map((o) => o.id as string).filter((id) => found.has(id))
    return ids.length ? ids : null
  } catch {
    return null
  }
}

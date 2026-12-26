import { NextResponse } from 'next/server'
import { containerOptions } from '@/config/containers'
import { fetchContainerSizes } from '@/lib/crm/containerTypes'

export const dynamic = 'force-dynamic'

/** Sizes offered on the website; `source` says whether the CRM master confirmed them. */
export async function GET() {
  const ids = await fetchContainerSizes()
  const list = containerOptions.filter((o) => !ids || ids.includes(o.id)).map(({ id, label, description }) => ({ id, label, description }))
  return NextResponse.json({ source: ids ? 'crm' : 'website', containerTypes: list }, { headers: { 'Cache-Control': 'public, max-age=60, stale-while-revalidate=300' } })
}

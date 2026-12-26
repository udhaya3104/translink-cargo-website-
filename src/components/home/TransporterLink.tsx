'use client'
import Link from 'next/link'
import { Go } from '@/components/ui/icons'
import { track } from '@/lib/analytics'

export function TransporterLink({ className = '' }: { className?: string }) {
  return (
    <Link href="/transporters" className={`btn btn-ghost !bg-white/10 ${className}`} onClick={() => track('transporter_join_click', { source: 'who' })}>
      Join as Transporter <Go />
    </Link>
  )
}

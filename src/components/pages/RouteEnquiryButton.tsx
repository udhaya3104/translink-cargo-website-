'use client'
import dynamic from 'next/dynamic'
import { useState } from 'react'
import { track } from '@/lib/analytics'

const RouteDialog = dynamic(() => import('@/components/forms/RouteEnquiryDialog'), { ssr: false })

export function RouteEnquiryButton() {
  const [s, set] = useState({ used: false, open: false })
  return (
    <>
      <button
        type="button"
        className="btn btn-ghost"
        aria-haspopup="dialog"
        onClick={() => {
          set({ used: true, open: true })
          track('route_enquiry_start', { source: 'contact' })
        }}
      >
        Check My Route
      </button>
      {s.used && <RouteDialog open={s.open} onClose={() => set((x) => ({ ...x, open: false }))} />}
    </>
  )
}

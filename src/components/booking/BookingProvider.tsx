'use client'
import dynamic from 'next/dynamic'
import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import type { ContainerSizeId } from '@/types/container'
import { track } from '@/lib/analytics'

const SelectorDialog = dynamic(() => import('./BookingSelector').then((r) => r.BookingSelectorDialog), { ssr: false })

interface Api {
  open: (o?: { size?: ContainerSizeId; source?: string }) => void
}
const Ctx = createContext<Api>({ open: () => {} })
export const useBooking = () => useContext(Ctx)

export function BookingProvider({ children }: { children: ReactNode }) {
  const [state, set] = useState<{ open: boolean; used: boolean; size?: ContainerSizeId }>({ open: false, used: false })
  const open = useCallback<Api['open']>((o = {}) => {
    set({ open: true, used: true, size: o.size })
    track('booking_selector_open', { source: o.source, size: o.size })
  }, [])
  const close = useCallback(() => set((s) => ({ ...s, open: false })), [])
  return (
    <Ctx.Provider value={useMemo(() => ({ open }), [open])}>
      {children}
      {state.used && <SelectorDialog open={state.open} onClose={close} size={state.size} />}
    </Ctx.Provider>
  )
}

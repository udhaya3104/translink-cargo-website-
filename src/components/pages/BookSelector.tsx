'use client'
import { useSearchParams } from 'next/navigation'
import { BookingSelector } from '@/components/booking/BookingSelector'
import { isContainerSize } from '@/config/containers'

export function BookSelector() {
  const s = useSearchParams().get('size')
  return <BookingSelector size={isContainerSize(s) ? s : undefined} />
}

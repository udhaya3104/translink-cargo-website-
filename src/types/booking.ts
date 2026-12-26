import type { z } from 'zod'
import type { bookingSchema } from '@/lib/validation/booking'

export type LoadedMovement = 'import' | 'export'
export type BookingInput = z.input<typeof bookingSchema>
export type BookingRequest = z.output<typeof bookingSchema>

export interface BookingAccepted {
  ok: true
  reference: string
  /** true only for the development mock, so the UI can label it */
  test: boolean
}

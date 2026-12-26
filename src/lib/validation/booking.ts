import { z } from 'zod'
import { containerOptions } from '@/config/containers'
import { optional, optionalEmail, phone, text, todayIST } from './common'

export const roles = ['Importer', 'Exporter', 'Customs broker (CHA)', 'Freight forwarder', 'Cargo owner', 'Other'] as const
export const timeSlots = ['Morning (6 am – 12 pm)', 'Afternoon (12 pm – 5 pm)', 'Evening (5 pm – 10 pm)', 'Night (10 pm – 6 am)'] as const

const sizes = containerOptions.map((c) => c.id) as [string, ...string[]]

const filled = (s: unknown) => typeof s === 'string' && s.trim().length >= 5

export const bookingSchema = z
  .object({
    movement: z.enum(['import', 'export']),
    size: z.enum(sizes, 'Choose a container size'),
    quantity: z.coerce.number('Enter the number of containers').int('Enter a whole number').min(1, 'At least 1 container').max(50, 'For more than 50 containers, please contact us'),
    cargo: text('a cargo description', 300, 3),
    weight: z.coerce.number('Enter the cargo weight in tonnes').positive('Enter the cargo weight in tonnes').max(2000, 'Check the weight – enter it in tonnes'),
    contactName: text('a contact name', 80),
    company: text('a company name', 120),
    mobile: phone,
    email: optionalEmail,
    role: z.enum(roles, 'Choose your role'),
    pickup: text('a pickup location', 160),
    pickupAddress: optional(300),
    delivery: text('a delivery location', 160),
    deliveryAddress: optional(300),
    date: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, 'Choose a preferred date')
      .refine((v) => !Number.isNaN(Date.parse(v)), 'Choose a valid date')
      .refine((v) => v >= todayIST(), 'Choose today or a later date'),
    time: z.enum(['', ...timeSlots]).default(''),
    shipmentRef: optional(60),
    containerNumber: optional(20).refine((v) => !v || /^[A-Z]{4}\s?\d{6}[\s-]?\d$/i.test(v), 'Use the format ABCD 1234567'),
    instructions: optional(600),
    consent: z.literal(true, 'Please confirm before submitting'),
  })
  // `when` makes these run even while other fields are still incomplete.
  .refine((v) => v.movement !== 'import' || filled(v.deliveryAddress), { path: ['deliveryAddress'], message: 'Enter the delivery address', when: () => true })
  .refine((v) => v.movement !== 'export' || filled(v.pickupAddress), { path: ['pickupAddress'], message: 'Enter the pickup address', when: () => true })

/** Everything the API needs on top of the form itself. */
export const bookingEnvelope = z.object({ requestId: z.uuid(), website: z.string().max(200).optional() })

export const stepFields = [
  ['size', 'quantity', 'cargo', 'weight'],
  ['contactName', 'company', 'mobile', 'email', 'role', 'pickup', 'pickupAddress', 'delivery', 'deliveryAddress', 'date', 'time', 'shipmentRef', 'containerNumber', 'instructions'],
  ['consent'],
] as const

/** Movement-specific wording, shared by the form, the review step and the CRM notes. */
export const routeCopy = {
  import: {
    pickup: { label: 'Pickup port or terminal', hint: 'For example the port or CFS where the container is' },
    delivery: { label: 'Delivery location', hint: 'City or area' },
    address: { name: 'deliveryAddress', label: 'Delivery address' },
  },
  export: {
    pickup: { label: 'Loading or stuffing location', hint: 'City or area' },
    delivery: { label: 'Destination port or terminal', hint: 'Port or terminal for gate-in' },
    address: { name: 'pickupAddress', label: 'Pickup address' },
  },
} as const

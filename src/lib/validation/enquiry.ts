import { z } from 'zod'
import { optional, optionalEmail, phone, text } from './common'

const optionalPhone = z.string().trim().max(24).refine((v) => !v || phone.safeParse(v).success, 'Enter a valid mobile number').default('')

export const contactSchema = z
  .object({
    name: text('your name', 80),
    company: optional(120),
    phone: optionalPhone,
    email: optionalEmail,
    message: text('a message', 1500, 10),
  })
  .refine((v) => Boolean(v.phone || v.email), { path: ['phone'], message: 'Enter a phone number or an email address', when: () => true })

export const routeSchema = z.object({
  pickup: text('a pickup location', 160),
  delivery: text('a delivery location', 160),
  movement: z.enum(['import', 'export', 'empty'], 'Choose a movement type'),
  name: text('a contact name', 80),
  mobile: phone,
  company: optional(120),
})
export type ContactInput = z.input<typeof contactSchema>
export type RouteInput = z.input<typeof routeSchema>

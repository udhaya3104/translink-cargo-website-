import { z } from 'zod'

export const text = (label: string, max: number, min = 2) =>
  z
    .string()
    .trim()
    .min(1, `Enter ${label}`)
    .min(min, `Enter ${label}`)
    .max(max, `Keep this under ${max} characters`)
export const optional = (max: number) => z.string().trim().max(max, `Keep this under ${max} characters`).default('')

/** Indian 10-digit mobiles (with or without +91) or any full international number. */
export const phone = z
  .string()
  .trim()
  .min(1, 'Enter a mobile number')
  .refine((v) => {
    const d = v.replace(/[\s()-]/g, '')
    return /^(?:\+91|91|0)?[6-9]\d{9}$/.test(d) || /^\+(?!91)[1-9]\d{7,14}$/.test(d)
  }, 'Enter a valid mobile number, for example 98765 43210')
  .transform((v) => {
    const d = v.replace(/[\s()-]/g, '')
    const m = /^(?:\+91|91|0)?([6-9]\d{9})$/.exec(d)
    return m ? `+91${m[1]}` : d
  })

export const email = z.string().trim().max(160).pipe(z.email('Enter a valid email address'))
export const optionalEmail = z
  .string()
  .trim()
  .max(160)
  .refine((v) => !v || z.email().safeParse(v).success, 'Enter a valid email address')
  .default('')

/** Calendar day in India, so "today" is the same on the server and in the browser. */
export const todayIST = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date())

export function fieldErrors(e: z.ZodError) {
  const out: Record<string, string> = {}
  for (const i of e.issues) out[String(i.path[0] ?? 'form')] ??= i.message
  return out
}

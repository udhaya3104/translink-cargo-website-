'use client'
import { zodResolver } from '@hookform/resolvers/zod'
import { Check, LoaderCircle, Minus, Pencil, Plus } from 'lucide-react'
import * as m from 'motion/react-m'
import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useForm, type FieldPath, type Resolver } from 'react-hook-form'
import { useSiteConfig } from '@/components/layout/SiteConfig'
import { Go } from '@/components/ui/icons'
import { containerById, containerOptions, defaultContainer, isContainerSize } from '@/config/containers'
import { track } from '@/lib/analytics'
import { postJson, requestIds } from '@/lib/utilities/postJson'
import { bookingSchema, roles, routeCopy, stepFields, timeSlots } from '@/lib/validation/booking'
import { todayIST } from '@/lib/validation/common'
import type { BookingAccepted, BookingInput, BookingRequest, LoadedMovement } from '@/types/booking'
import type { ContainerSizeId } from '@/types/container'
import type { ApiFailure } from '@/types/integration'
import { Field, fieldProps, Notice, Trap } from './Field'

export const LAST_BOOKING = 'tlk:last-booking'
type Values = BookingInput & { website?: string }
const stepNames = ['Movement', 'Contact, route & schedule', 'Review & submit']
const stills: Record<ContainerSizeId, string> = { '20ft': 'teal-3d', '40ft': 'teal40-3d', '40hc': 'teal40-3d', '45ft': 'teal40-3d' }

export function BookingForm({ movement }: { movement: LoadedMovement }) {
  const router = useRouter()
  const cfg = useSiteConfig()
  const sizes = cfg.containerSizes ? containerOptions.filter((o) => cfg.containerSizes!.includes(o.id)) : containerOptions
  const [step, setStep] = useState(0)
  const [error, setError] = useState<ApiFailure | null>(null)
  const [busy, setBusy] = useState(false)
  const lock = useRef(false)
  const started = useRef(false)
  const head = useRef<HTMLHeadingElement>(null)
  const [nextId] = useState(requestIds)
  const copy = routeCopy[movement]
  const Name = movement === 'import' ? 'Import' : 'Export'

  const { register, handleSubmit, trigger, getValues, setValue, setError: setFieldError, setFocus, watch, formState } = useForm<Values, unknown, BookingRequest>({
    resolver: zodResolver(bookingSchema) as unknown as Resolver<Values, unknown, BookingRequest>,
    mode: 'onTouched',
    defaultValues: {
      movement,
      size: defaultContainer,
      quantity: 1,
      cargo: '',
      weight: '',
      contactName: '',
      company: '',
      mobile: '',
      email: '',
      role: '' as BookingInput['role'],
      pickup: '',
      pickupAddress: '',
      delivery: '',
      deliveryAddress: '',
      date: '',
      time: '',
      shipmentRef: '',
      containerNumber: '',
      instructions: '',
      consent: false as unknown as true,
    },
  })
  const err = formState.errors as Partial<Record<FieldPath<Values>, { message?: string }>>
  const e = (n: FieldPath<Values>) => err[n]?.message
  const bind = (n: FieldPath<Values>, hint = false) => ({ ...register(n), ...fieldProps(`b-${n}`, e(n), hint) })
  const v = watch()
  const size = containerById(v.size as ContainerSizeId)

  // Read after hydration so the form itself can be part of the static page.
  useEffect(() => {
    const wanted = new URLSearchParams(window.location.search).get('size')
    if (isContainerSize(wanted)) setValue('size', wanted)
  }, [setValue])
  useEffect(() => {
    if (sizes.length && !sizes.some((s) => s.id === getValues('size'))) setValue('size', sizes[0].id)
  }, [sizes, getValues, setValue])

  const show = (n: number) => {
    setStep(n)
    requestAnimationFrame(() => {
      head.current?.focus({ preventScroll: true })
      head.current?.closest('form')?.scrollIntoView({ block: 'start' })
    })
  }
  const next = async () => {
    if (!started.current) {
      started.current = true
      track('booking_form_start', { movement })
    }
    const fields = [...stepFields[step]] as FieldPath<Values>[]
    let good = await trigger(fields, { shouldFocus: true })
    if (step === 1 && cfg.bookingEmailRequired && !getValues('email')?.trim()) {
      setFieldError('email', { message: 'Enter your email address' })
      if (good) setFocus('email')
      good = false
    }
    if (!good) return
    track('booking_form_step_complete', { movement, step: step + 1 })
    show(step + 1)
  }

  const send = async (data: BookingRequest) => {
    if (lock.current) return
    lock.current = true
    setBusy(true)
    setError(null)
    const r = await postJson<BookingAccepted>('/api/bookings', { ...getValues(), ...data, requestId: nextId(data) })
    if (r.ok) {
      track('booking_request_success', { movement, size: data.size })
      try {
        sessionStorage.setItem(LAST_BOOKING, JSON.stringify({ reference: r.reference, test: r.test, movement, size: data.size, quantity: data.quantity }))
      } catch {}
      router.push('/book/success')
      return
    }
    track('booking_request_failure', { movement, code: r.code })
    lock.current = false
    setBusy(false)
    setError(r)
    if (r.fields) {
      const names = Object.keys(r.fields) as FieldPath<Values>[]
      names.forEach((n) => setFieldError(n, { message: r.fields![n] }))
      const at = stepFields.findIndex((s) => names.some((n) => (s as readonly string[]).includes(n)))
      if (at >= 0 && at < 2) show(at)
    }
    requestAnimationFrame(() => document.getElementById('booking-error')?.focus())
  }
  const submit = (x: FormEvent) => void handleSubmit(send)(x)

  const off = cfg.loaded && cfg.booking === 'off'
  const review: [string, number, [string, string | undefined][]][] = [
    ['Movement', 0, [['Movement type', Name], ['Container', `${v.quantity} × ${size.label}`], ['Cargo', v.cargo as string], ['Approx. weight', `${v.weight} tonnes`]]],
    ['Contact', 1, [['Name', v.contactName as string], ['Company', v.company as string], ['Mobile', v.mobile as string], ['Email', v.email], ['Role', v.role]]],
    ['Route', 1, [[copy.pickup.label, v.pickup as string], ['Pickup address', v.pickupAddress], [copy.delivery.label, v.delivery as string], ['Delivery address', v.deliveryAddress]]],
    ['Schedule', 1, [['Preferred date', v.date && new Date(`${v.date}T00:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })], ['Preferred time', v.time], ['Shipment reference', v.shipmentRef], ['Container number', v.containerNumber?.toUpperCase()], ['Instructions', v.instructions]]],
  ]
  const address = (
    <Field id={`b-${copy.address.name}`} label={copy.address.label} error={e(copy.address.name)} className="sm:col-span-2">
      <textarea rows={2} autoComplete="street-address" {...bind(copy.address.name)} />
    </Field>
  )

  return (
    <div className="grid items-start gap-[clamp(20px,2.4vw,40px)] lg:grid-cols-[1fr_minmax(300px,380px)]">
      <form noValidate onSubmit={step === 2 ? submit : (x) => (x.preventDefault(), void next())} className="relative scroll-mt-24 rounded-[26px] panel p-[clamp(18px,2.6vw,40px)]">
        <ol className="mb-7 grid grid-cols-3 gap-2 sm:gap-4" aria-label="Progress">
          {stepNames.map((n, i) => (
            <li key={n} aria-current={i === step ? 'step' : undefined}>
              <span className="block h-1.5 overflow-hidden rounded-full bg-line">
                <span className="block h-full origin-left rounded-full bg-[linear-gradient(90deg,#008779,#19e5c4)] transition-transform duration-700 ease-out-soft" style={{ transform: `scaleX(${i <= step ? 1 : 0})` }} />
              </span>
              <span className={`mt-2 flex items-center gap-2 font-display text-[0.82rem] font-bold sm:text-[0.95rem] ${i <= step ? 'text-teal-ink' : 'text-body'}`}>
                <span className={`grid size-6 shrink-0 place-items-center rounded-full text-[0.78rem] ${i < step ? 'bg-teal text-white' : i === step ? 'bg-teal text-white' : 'bg-line text-ink'}`}>{i < step ? <Check size={14} aria-hidden /> : i + 1}</span>
                <span className="max-sm:hidden">{n}</span>
                <span className="sr-only sm:hidden">{n}</span>
              </span>
            </li>
          ))}
        </ol>

        {off && (
          <div className="mb-6">
            <Notice title="Online booking is not connected yet">You can look through the form, but requests cannot be submitted right now.</Notice>
          </div>
        )}
        {cfg.booking === 'mock' && (
          <div className="mb-6">
            <Notice title="Development mode">Submissions stay on this computer and return a TEST reference.</Notice>
          </div>
        )}

        <m.div key={step} initial={{ opacity: 0, x: 34 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}>
          <h2 ref={head} tabIndex={-1} className="text-[clamp(1.5rem,1.2rem+1vw,2.1rem)] outline-none">
            {step === 0 ? 'What are you moving?' : step === 1 ? 'Who, where and when?' : 'Check your request'}
          </h2>

          {step === 0 && (
            <div className="mt-6 grid gap-6 sm:grid-cols-2">
              <fieldset className="sm:col-span-2">
                <legend className="mb-2 font-display text-[0.98rem] font-bold">Container size</legend>
                <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
                  {sizes.map((o) => (
                    <label key={o.id} className="group relative flex cursor-pointer flex-col justify-between gap-2 rounded-2xl border-[1.5px] border-white/26 p-3 transition-[border-color,background-color,box-shadow] duration-300 hover:border-turquoise has-checked:border-turquoise has-checked:bg-soft-mint has-checked:shadow-[0_18px_30px_-22px_rgb(0_109_98/0.8)] has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-teal-2">
                      <input type="radio" value={o.id} {...register('size')} className="sr-only" />
                      <img src={`/art/${stills[o.id]}.webp`} alt="" width={220} height={90} className="h-[62px] w-full object-contain object-left transition-transform duration-500 group-hover:scale-105" />
                      <span className="flex items-center justify-between font-display font-bold">
                        {o.label}
                        <span className="grid size-5 place-items-center rounded-full border-[1.5px] border-white/50 text-transparent group-has-checked:border-turquoise group-has-checked:bg-teal group-has-checked:text-white">
                          <Check size={13} aria-hidden />
                        </span>
                      </span>
                    </label>
                  ))}
                </div>
                <p className="mt-2 text-[0.86rem] text-body">{size.description} Confirm availability for your route.</p>
              </fieldset>
              <Field id="b-quantity" label="Number of containers" error={e('quantity')}>
                <div className="flex items-center gap-2">
                  <button type="button" className="grid size-[52px] shrink-0 place-items-center rounded-[13px] border-[1.5px] border-white/26 hover:border-turquoise" aria-label="One container fewer" onClick={() => setValue('quantity', Math.max(1, (Number(v.quantity) || 1) - 1), { shouldValidate: true })}>
                    <Minus size={18} aria-hidden />
                  </button>
                  <input type="number" inputMode="numeric" min={1} max={50} {...bind('quantity')} className="field text-center font-display font-bold" />
                  <button type="button" className="grid size-[52px] shrink-0 place-items-center rounded-[13px] border-[1.5px] border-white/26 hover:border-turquoise" aria-label="One container more" onClick={() => setValue('quantity', Math.min(50, (Number(v.quantity) || 0) + 1), { shouldValidate: true })}>
                    <Plus size={18} aria-hidden />
                  </button>
                </div>
              </Field>
              <Field id="b-weight" label="Approx. cargo weight (tonnes)" error={e('weight')} hint="Total for all containers">
                <input type="number" inputMode="decimal" step="any" min={0} {...bind('weight', true)} />
              </Field>
              <Field id="b-cargo" label="Cargo description" error={e('cargo')} className="sm:col-span-2">
                <textarea rows={3} placeholder="For example: palletised machine parts" {...bind('cargo')} />
              </Field>
            </div>
          )}

          {step === 1 && (
            <div className="mt-6 grid gap-x-5 gap-y-5 sm:grid-cols-2">
              <h3 className="text-[1.2rem] sm:col-span-2">Contact</h3>
              <Field id="b-contactName" label="Contact name" error={e('contactName')}>
                <input autoComplete="name" {...bind('contactName')} />
              </Field>
              <Field id="b-company" label="Company" error={e('company')}>
                <input autoComplete="organization" {...bind('company')} />
              </Field>
              <Field id="b-mobile" label="Mobile number" error={e('mobile')}>
                <input type="tel" inputMode="tel" autoComplete="tel" {...bind('mobile')} />
              </Field>
              <Field id="b-email" label="Email" optional={!cfg.bookingEmailRequired} error={e('email')}>
                <input type="email" inputMode="email" autoComplete="email" {...bind('email')} />
              </Field>
              <Field id="b-role" label="Your role" error={e('role')} className="sm:col-span-2">
                <select {...bind('role')}>
                  <option value="">Choose your role</option>
                  {roles.map((r) => (
                    <option key={r}>{r}</option>
                  ))}
                </select>
              </Field>

              <h3 className="mt-3 text-[1.2rem] sm:col-span-2">Route</h3>
              <Field id="b-pickup" label={copy.pickup.label} error={e('pickup')} hint={copy.pickup.hint} className={movement === 'import' ? 'sm:col-span-2' : 'sm:col-span-2'}>
                <input {...bind('pickup', true)} />
              </Field>
              {movement === 'export' && address}
              <Field id="b-delivery" label={copy.delivery.label} error={e('delivery')} hint={copy.delivery.hint} className="sm:col-span-2">
                <input {...bind('delivery', true)} />
              </Field>
              {movement === 'import' && address}

              <h3 className="mt-3 text-[1.2rem] sm:col-span-2">Schedule</h3>
              <Field id="b-date" label="Preferred date" error={e('date')}>
                <input type="date" min={todayIST()} suppressHydrationWarning {...bind('date')} />
              </Field>
              <Field id="b-time" label="Preferred time" optional error={e('time')}>
                <select {...bind('time')}>
                  <option value="">Any time</option>
                  {timeSlots.map((r) => (
                    <option key={r}>{r}</option>
                  ))}
                </select>
              </Field>
              <Field id="b-shipmentRef" label="Shipment reference" optional error={e('shipmentRef')} hint="BL, booking or job number">
                <input {...bind('shipmentRef', true)} />
              </Field>
              <Field id="b-containerNumber" label="Container number" optional error={e('containerNumber')} hint="ABCD 1234567">
                <input autoCapitalize="characters" {...bind('containerNumber', true)} />
              </Field>
              <Field id="b-instructions" label="Special instructions" optional error={e('instructions')} className="sm:col-span-2">
                <textarea rows={3} {...bind('instructions')} />
              </Field>
            </div>
          )}

          {step === 2 && (
            <div className="mt-5 grid gap-4">
              {review.map(([title, at, rows]) => (
                <section key={title} className="rounded-2xl bg-mist p-5" aria-label={title}>
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="text-[1.12rem]">{title}</h3>
                    <button type="button" onClick={() => show(at)} className="inline-flex min-h-11 items-center gap-1.5 rounded-lg px-2 font-display font-bold text-teal-ink hover:underline">
                      <Pencil size={15} aria-hidden /> Edit<span className="sr-only"> {title.toLowerCase()}</span>
                    </button>
                  </div>
                  <dl className="mt-1 grid gap-x-6 gap-y-3 sm:grid-cols-2">
                    {rows
                      .filter(([, x]) => x)
                      .map(([k, x]) => (
                        <div key={k} className="min-w-0">
                          <dt className="text-[0.86rem] text-body">{k}</dt>
                          <dd className="font-semibold break-words whitespace-pre-line">{x}</dd>
                        </div>
                      ))}
                  </dl>
                </section>
              ))}
              <div>
                <label className="flex cursor-pointer items-start gap-3 text-[0.98rem]">
                  <input type="checkbox" {...register('consent')} aria-invalid={e('consent') ? true : undefined} aria-describedby={e('consent') ? 'b-consent-err' : undefined} className="mt-0.5 size-6 shrink-0 accent-[#008779]" />
                  <span>
                    The details above are correct, and I agree that TRANSLINK CARGO may use them to review and respond to this request, as described in the{' '}
                    <a href="/privacy-policy" target="_blank" className="font-semibold text-teal-ink underline underline-offset-4">
                      Privacy Policy
                    </a>
                    .
                  </span>
                </label>
                {e('consent') && (
                  <p id="b-consent-err" className="mt-1.5 text-[0.9rem] font-medium text-[#ffa39c]">
                    {e('consent')}
                  </p>
                )}
              </div>
              <p className="text-[0.95rem] text-body">Submitting sends a request for review. It does not confirm a vehicle.</p>
            </div>
          )}
        </m.div>

        <Trap register={register('website')} />
        {error && (
          <div className="mt-6">
            <Notice id="booking-error" tone="error" title={error.code === 'VALIDATION' ? 'Some details need attention' : 'Your request was not confirmed'}>
              {error.message}
            </Notice>
          </div>
        )}
        {/* Keeps focus in the field while the mouse is down: an error line that disappears on blur would move the button away from the pointer and lose the click. */}
        <div className="mt-8 flex flex-wrap-reverse items-center justify-between gap-3" onMouseDown={(x) => x.preventDefault()}>
          {step > 0 ? (
            <button type="button" className="btn btn-outline" onClick={() => show(step - 1)} disabled={busy}>
              Back
            </button>
          ) : (
            <span />
          )}
          <button type="submit" className="btn btn-bright max-sm:w-full" disabled={busy || (step === 2 && off)}>
            {busy ? (
              <>
                <LoaderCircle size={19} className="animate-spin" aria-hidden /> Submitting…
              </>
            ) : step === 2 ? (
              'Submit Request'
            ) : (
              <>
                Continue <Go />
              </>
            )}
          </button>
        </div>
        <p className="sr-only" role="status">
          {busy ? 'Submitting your request' : ''}
        </p>
      </form>

      <aside aria-label="Request summary" className="on-dark sticky top-24 overflow-hidden rounded-[26px] bg-[radial-gradient(120%_80%_at_80%_0%,#0b4a5c,#04182b_62%)] p-6 text-white max-lg:static">
        <p className="eyebrow text-mint">{Name} request</p>
        <m.img key={size.id} src={`/art/${stills[size.id]}.webp`} alt="" width={1100} height={448} initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }} className="my-5 h-[130px] w-full object-contain drop-shadow-[0_26px_24px_rgb(0_0_0/0.5)]" />
        <p className="font-display text-[1.5rem] font-extrabold tracking-[-0.03em]">
          {Number(v.quantity) || 1} × {size.label}
        </p>
        <ol className="mt-4 grid gap-3 border-l-2 border-dashed border-turquoise/50 pl-4 text-[0.98rem]">
          {[
            [copy.pickup.label, v.pickup],
            [copy.delivery.label, v.delivery],
          ].map(([k, x], i) => (
            <li key={i} className="relative before:absolute before:top-1.5 before:-left-[23px] before:size-3 before:rounded-full before:bg-turquoise">
              <span className="block text-[0.84rem] text-white/70">{k as string}</span>
              <span className="font-semibold break-words">{(x as string) || '—'}</span>
            </li>
          ))}
        </ol>
        <p className="mt-6 border-t border-white/15 pt-4 text-[0.92rem] text-white/80">You receive a reference once our booking system accepts the request. Our operations team then reviews it.</p>
      </aside>
    </div>
  )
}

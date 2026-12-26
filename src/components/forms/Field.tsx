import { CircleAlert } from 'lucide-react'
import type { ReactNode } from 'react'

interface Props {
  id: string
  label: string
  error?: string
  hint?: string
  optional?: boolean
  className?: string
  children: ReactNode
}

export function Field({ id, label, error, hint, optional, className = '', children }: Props) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 flex items-baseline justify-between gap-3 font-display text-[0.98rem] font-bold">
        {label}
        {optional && <span className="text-[0.82rem] font-medium text-body">Optional</span>}
      </label>
      {children}
      {hint && !error && (
        <p id={`${id}-hint`} className="mt-1.5 text-[0.86rem] text-body">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-err`} className="mt-1.5 flex items-start gap-1.5 text-[0.9rem] font-medium text-[#ffa39c]">
          <CircleAlert size={16} className="mt-[3px] shrink-0" aria-hidden />
          {error}
        </p>
      )}
    </div>
  )
}

/** Accessibility attributes that tie an input to its hint and error. */
export const fieldProps = (id: string, error?: string, hint?: boolean) => ({
  id,
  className: 'field',
  'aria-invalid': error ? true : undefined,
  'aria-describedby': error ? `${id}-err` : hint ? `${id}-hint` : undefined,
})

export function Notice({ tone = 'info', title, children, id }: { tone?: 'info' | 'error' | 'ok'; title: string; children?: ReactNode; id?: string }) {
  const c = { info: 'border-amber/50 bg-[#14303a]', error: 'border-[#ff8f88]/50 bg-[#3a171c]', ok: 'border-turquoise/50 bg-soft-mint' }[tone]
  return (
    <div id={id} role={tone === 'error' ? 'alert' : 'status'} tabIndex={-1} className={`rounded-2xl border px-5 py-4 ${c}`}>
      <p className="font-display font-bold">{title}</p>
      {children && <div className="mt-1 text-[0.98rem] text-body">{children}</div>}
    </div>
  )
}

/** Hidden from people; automated form fillers tend to complete it. */
export function Trap({ register }: { register: object }) {
  return (
    <div aria-hidden className="absolute -left-[9999px] size-px overflow-hidden">
      <label>
        Website
        <input type="text" tabIndex={-1} autoComplete="off" {...register} />
      </label>
    </div>
  )
}

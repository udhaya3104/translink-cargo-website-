'use client'
import { zodResolver } from '@hookform/resolvers/zod'
import { LoaderCircle } from 'lucide-react'
import { useRef, useState, type FormEvent, type ReactNode } from 'react'
import { useForm, type DefaultValues, type FieldValues, type Path, type Resolver } from 'react-hook-form'
import type { z } from 'zod'
import { postJson, requestIds } from '@/lib/utilities/postJson'
import type { ApiFailure } from '@/types/integration'
import { Field, fieldProps, Notice, Trap } from './Field'

export interface SimpleField<T> {
  name: keyof T & string
  label: string
  type?: 'text' | 'tel' | 'email' | 'textarea' | 'select'
  options?: { value: string; label: string }[]
  optional?: boolean
  auto?: string
  wide?: boolean
}
interface Props<T extends FieldValues> {
  id: string
  endpoint: string
  schema: z.ZodType<T, T>
  defaults: DefaultValues<T>
  fields: SimpleField<T>[]
  submit: string
  available: boolean
  onSuccess?: () => void
  done: ReactNode
}

/** Contact and route enquiries share validation, error and retry behaviour. */
export function SimpleForm<T extends FieldValues>({ id, endpoint, schema, defaults, fields, submit, available, onSuccess, done }: Props<T>) {
  const { register, handleSubmit, getValues, setError, formState } = useForm<T>({ resolver: zodResolver(schema as never) as unknown as Resolver<T>, mode: 'onTouched', defaultValues: defaults })
  const [fail, setFail] = useState<ApiFailure | null>(null)
  const [state, setState] = useState<'idle' | 'busy' | 'done'>('idle')
  const lock = useRef(false)
  const [nextId] = useState(requestIds)
  const err = formState.errors as Record<string, { message?: string } | undefined>

  const send = async (data: T) => {
    if (lock.current) return
    lock.current = true
    setState('busy')
    setFail(null)
    const r = await postJson<{ ok: true }>(endpoint, { ...getValues(), ...data, requestId: nextId(data) })
    lock.current = false
    if (r.ok) {
      setState('done')
      onSuccess?.()
      return
    }
    setState('idle')
    setFail(r)
    for (const [k, message] of Object.entries(r.fields ?? {})) setError(k as Path<T>, { message })
  }
  const onSubmit = (e: FormEvent) => void handleSubmit(send)(e)

  if (state === 'done') return <>{done}</>
  return (
    <form noValidate onSubmit={onSubmit} className="relative grid gap-5 sm:grid-cols-2">
      {!available && (
        <div className="sm:col-span-2">
          <Notice title="Online enquiries are not connected yet">This form cannot be sent right now. Please check back soon.</Notice>
        </div>
      )}
      {fields.map((f) => {
        const fid = `${id}-${f.name}`
        const message = err[f.name]?.message
        const p = { ...register(f.name as unknown as Path<T>), ...fieldProps(fid, message), autoComplete: f.auto }
        return (
          <Field key={f.name} id={fid} label={f.label} optional={f.optional} error={message} className={f.wide ? 'sm:col-span-2' : ''}>
            {f.type === 'textarea' ? (
              <textarea rows={5} {...p} />
            ) : f.type === 'select' ? (
              <select {...p}>
                <option value="">Choose…</option>
                {f.options!.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            ) : (
              <input type={f.type ?? 'text'} {...p} />
            )}
          </Field>
        )
      })}
      <Trap register={register('website' as Path<T>)} />
      {fail && (
        <div className="sm:col-span-2">
          <Notice tone="error" title="Not sent">
            {fail.message}
          </Notice>
        </div>
      )}
      <button type="submit" onMouseDown={(x) => x.preventDefault()} className="btn btn-bright w-full sm:col-span-2 sm:w-fit" disabled={!available || state === 'busy'}>
        {state === 'busy' ? (
          <>
            <LoaderCircle size={19} className="animate-spin" aria-hidden /> Sending…
          </>
        ) : (
          submit
        )}
      </button>
    </form>
  )
}

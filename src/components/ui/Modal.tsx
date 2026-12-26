'use client'
import { X } from 'lucide-react'
import { useEffect, useRef, type ReactNode } from 'react'

interface Props {
  open: boolean
  onClose: () => void
  labelledBy: string
  children: ReactNode
  className?: string
}

/** Native <dialog>: focus trap, Escape, inert background and focus return come from the platform. */
export function Modal({ open, onClose, labelledBy, children, className = '' }: Props) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (open && !d.open) {
      d.showModal()
      document.documentElement.style.overflow = 'hidden'
    } else if (!open && d.open) d.close()
    return () => {
      document.documentElement.style.overflow = ''
    }
  }, [open])
  return (
    <dialog
      ref={ref}
      className={`sheet ${className}`}
      aria-labelledby={labelledBy}
      onClose={() => {
        document.documentElement.style.overflow = ''
        onClose()
      }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      {open && (
        <div className="relative max-h-[calc(100dvh-32px)] overflow-y-auto overscroll-contain rounded-[26px] border border-white/16 bg-[linear-gradient(160deg,#0b3b54,#051d33_55%)] text-ink shadow-[0_40px_120px_-30px_rgb(0_8_20/0.95)]">
          <button type="button" onClick={onClose} className="absolute top-4 right-4 z-10 grid size-11 place-items-center rounded-full bg-mist text-ink transition-colors hover:bg-soft-mint" aria-label="Close">
            <X size={20} aria-hidden />
          </button>
          {children}
        </div>
      )}
    </dialog>
  )
}

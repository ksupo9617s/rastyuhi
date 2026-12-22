import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode, TextareaHTMLAttributes } from 'react'

export function Screen({ children }: { children: ReactNode }) {
  return <div className="animate-rise mx-auto w-full max-w-lg px-4 pt-2">{children}</div>
}

export function Card({
  children,
  className = '',
  onClick,
}: {
  children: ReactNode
  className?: string
  onClick?: () => void
}) {
  const classes = `rounded-3xl bg-card shadow-[var(--shadow-card)] ${className}`
  if (onClick) {
    return (
      <button type="button" onClick={onClick} className={`pressable w-full text-left ${classes}`}>
        {children}
      </button>
    )
  }
  return <div className={classes}>{children}</div>
}

export function PrimaryButton({
  children,
  className = '',
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      className={`pressable inline-flex items-center justify-center gap-2 rounded-2xl bg-primary px-4 py-3 text-[15px] font-medium text-card shadow-[var(--shadow-soft)] disabled:opacity-50 ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}

export function GhostButton({
  children,
  className = '',
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      className={`pressable inline-flex items-center justify-center gap-2 rounded-2xl bg-chip px-4 py-3 text-[15px] font-medium text-primary ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}

export function Chip({
  active,
  children,
  onClick,
}: {
  active?: boolean
  children: ReactNode
  onClick?: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`pressable shrink-0 rounded-full px-3.5 py-2 text-sm ${
        active ? 'bg-primary text-card' : 'bg-chip text-primary'
      }`}
    >
      {children}
    </button>
  )
}

export function Field({
  label,
  children,
}: {
  label: string
  children: ReactNode
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm text-muted">{label}</span>
      {children}
    </label>
  )
}

const fieldClass =
  'w-full rounded-2xl bg-bg px-4 py-3 text-[15px] text-ink outline-none ring-0 placeholder:text-muted/70'

export function TextInput(props: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={fieldClass} {...props} />
}

export function TextArea(props: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={`${fieldClass} min-h-28 resize-none`} {...props} />
}

export function Toggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean
  onChange: (value: boolean) => void
  label: string
}) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className="pressable flex w-full items-center justify-between rounded-2xl bg-bg px-4 py-3"
    >
      <span className="text-[15px]">{label}</span>
      <span
        className={`relative h-7 w-12 rounded-full transition ${checked ? 'bg-primary' : 'bg-chip'}`}
      >
        <span
            className={`absolute top-0.5 h-6 w-6 rounded-full bg-card shadow-sm transition ${
            checked ? 'left-[22px]' : 'left-0.5'
          }`}
        />
      </span>
    </button>
  )
}

export function ConfirmDialog({
  open,
  title,
  text,
  confirmLabel,
  onConfirm,
  onCancel,
}: {
  open: boolean
  title: string
  text: string
  confirmLabel: string
  onConfirm: () => void
  onCancel: () => void
}) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/30 p-4 sm:items-center">
      <div className="animate-rise w-full max-w-sm rounded-3xl bg-card p-5 shadow-[var(--shadow-soft)]">
        <h2 className="text-lg font-semibold">{title}</h2>
        <p className="mt-2 text-sm leading-6 text-muted">{text}</p>
        <div className="mt-5 grid grid-cols-2 gap-2">
          <GhostButton onClick={onCancel}>Отмена</GhostButton>
          <button
            type="button"
            onClick={onConfirm}
            className="pressable rounded-2xl bg-warm px-4 py-3 text-[15px] font-medium text-card"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}

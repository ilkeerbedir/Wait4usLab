import { useEffect, useRef, useState, type ReactNode } from 'react'

interface Props { className?: string; label: string; button: ReactNode; align?: 'left' | 'right'; up?: boolean; children(close: () => void): ReactNode }

/** A panel that opens from a button. A click outside or Esc closes it. */
export function Menu({ className = '', label, button, align = 'left', up, children }: Props) {
  const [open, setOpen] = useState(false), ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const out = (e: PointerEvent): void => { if (!ref.current!.contains(e.target as Node)) setOpen(false) }
    const esc = (e: KeyboardEvent): void => { if (e.key === 'Escape') { setOpen(false); ref.current?.querySelector('button')?.focus() } }
    window.addEventListener('pointerdown', out, true); window.addEventListener('keydown', esc)
    ref.current?.querySelector<HTMLElement>('[data-current]')?.scrollIntoView({ block: 'center' })
    return () => { window.removeEventListener('pointerdown', out, true); window.removeEventListener('keydown', esc) }
  }, [open])
  return (
    <div className="menu" ref={ref}>
      <button type="button" className={className} aria-label={label} title={label} aria-expanded={open} onClick={() => setOpen(!open)}>{button}</button>
      {open && <div className={`pop pop-${align}${up ? ' pop-up' : ''}`}>{children(() => setOpen(false))}</div>}
    </div>
  )
}

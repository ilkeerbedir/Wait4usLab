import type { PointerEvent } from 'react'

interface Props { dir: 'x' | 'y'; label: string; value: number; min: number; max: number; onChange(v: number): void; onDone(v: number): void }

/** Resizes the panels with the mouse or the arrow keys. */
export function Splitter({ dir, label, value, min, max, onChange, onDone }: Props) {
  const clamp = (v: number): number => Math.min(max, Math.max(min, v))
  const down = (e: PointerEvent<HTMLDivElement>): void => {
    const el = e.currentTarget, box = el.parentElement!.getBoundingClientRect()
    let last = value
    el.setPointerCapture(e.pointerId)
    const move = (m: globalThis.PointerEvent): void => { last = clamp(dir === 'x' ? ((m.clientX - box.left) / box.width) * 100 : ((box.bottom - m.clientY) / box.height) * 100); onChange(last) }
    const up = (): void => { el.removeEventListener('pointermove', move); onDone(last) }
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerup', up, { once: true })
  }
  return (
    <div className={'split split-' + dir} role="separator" aria-orientation={dir === 'x' ? 'vertical' : 'horizontal'} aria-label={label} aria-valuenow={Math.round(value)} aria-valuemin={min} aria-valuemax={max} tabIndex={0}
      onPointerDown={down}
      onKeyDown={e => { const d = { ArrowLeft: -2, ArrowDown: -2, ArrowRight: 2, ArrowUp: 2 }[e.key]; if (d) { e.preventDefault(); onDone(clamp(value + d)) } }} />
  )
}

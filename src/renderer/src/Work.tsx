import { useEffect, useRef, type CSSProperties } from 'react'
import { BottomPanel } from './components/BottomPanel'
import { EditorPane } from './components/EditorPane'
import { Splitter } from './components/Splitter'
import { TaskPanel } from './components/TaskPanel'
import { updateSettings, useStore } from './store'

const cols = (open: boolean, pct: number): string => (open ? `${pct}% 1px minmax(0, 1fr)` : '0 0 minmax(0, 1fr)')
const rows = (open: boolean, max: boolean, pct: number): string => (!open ? 'minmax(0, 1fr) 0 0' : max ? '0 0 minmax(0, 1fr)' : `minmax(0, 1fr) 1px ${pct}%`)

/** The question screen. It is loaded after the home page, because the editor is most of the app's code. */
export default function Work() {
  const on = useStore(s => s.view === 'work'), max = useStore(s => s.bottomMax)
  const leftOpen = useStore(s => s.settings.leftOpen), bottomOpen = useStore(s => s.settings.bottomOpen), leftPct = useStore(s => s.settings.leftPct), bottomPct = useStore(s => s.settings.bottomPct)
  const main = useRef<HTMLElement>(null), right = useRef<HTMLElement>(null)
  const x: CSSProperties = { gridTemplateColumns: cols(leftOpen, leftPct) }, y: CSSProperties = { gridTemplateRows: rows(bottomOpen, max, bottomPct) }
  // while dragging only the grid moves, the setting is saved once at the end
  const dragX = (n: number): void => { main.current!.style.gridTemplateColumns = cols(true, n) }, dragY = (n: number): void => { right.current!.style.gridTemplateRows = rows(true, false, n) }
  useEffect(() => { if (on) window.dispatchEvent(new Event('resize')) }, [on])
  return (
    <main ref={main} className={'work' + (leftOpen ? '' : ' no-left')} hidden={!on} style={x}>
      <TaskPanel />
      <Splitter dir="x" label="Görev paneli genişliği" value={leftPct} min={22} max={55} onChange={dragX} onDone={n => void updateSettings({ leftPct: n })} />
      <section ref={right} className={'right' + (bottomOpen ? '' : ' no-bottom') + (bottomOpen && max ? ' no-editor' : '')} style={y}>
        <EditorPane />
        <Splitter dir="y" label="Terminal yüksekliği" value={bottomPct} min={14} max={75} onChange={dragY} onDone={n => void updateSettings({ bottomPct: n })} />
        <BottomPanel />
      </section>
    </main>
  )
}

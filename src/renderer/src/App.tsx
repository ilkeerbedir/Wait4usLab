import { lazy, Suspense, useEffect, useState } from 'react'
import { StatusBar } from './components/StatusBar'
import { TopBar } from './components/TopBar'
import { Pages } from './pages/Pages'
import { activeContest, check, editor, endContest, formatCode, get, go, runCode, step, stopRun, updateSettings, useStore, zoom } from './store'

const Work = lazy(() => import('./Work'))

/** Matches on the typed character where possible, so the shortcuts also work on a Turkish keyboard. */
function onKey(e: KeyboardEvent): void {
  const s = get(), ctrl = (e.ctrlKey || e.metaKey) && !e.altKey, work = s.view === 'work'
  const act =
    e.key === 'F11' ? () => window.api.fullscreen()
    : e.shiftKey && e.key === 'F5' ? stopRun
    : ctrl && e.key === ',' ? () => go('settings')
    : ctrl && (e.key === '+' || e.code === 'NumpadAdd') ? () => zoom(1)
    : ctrl && (e.key === '-' || e.code === 'NumpadSubtract') ? () => zoom(-1)
    : !work ? null
    : ctrl && e.key === 'Enter' ? (e.shiftKey ? check : runCode)
    : ctrl && !e.shiftKey && e.code === 'KeyS' ? async () => { if (s.settings.formatOnSave) await formatCode(); await editor.flush() }
    : ctrl && !e.shiftKey && e.code === 'KeyB' ? () => updateSettings({ leftOpen: !s.settings.leftOpen })
    : ctrl && !e.shiftKey && e.code === 'KeyJ' ? () => updateSettings({ bottomOpen: !s.settings.bottomOpen })
    : ctrl && e.key === '/' ? () => editor.action('editor.action.commentLine')
    : e.altKey && e.shiftKey && !e.ctrlKey && e.code === 'KeyF' ? formatCode
    : e.altKey && !e.ctrlKey && !e.shiftKey && e.key === 'ArrowRight' ? () => step(1)
    : e.altKey && !e.ctrlKey && !e.shiftKey && e.key === 'ArrowLeft' ? () => step(-1)
    : null
  if (act) { e.preventDefault(); e.stopPropagation(); void act() }
}

export function App() {
  const view = useStore(s => s.view), [work, setWork] = useState(false), notice = useStore(s => s.notice), contest = useStore(activeContest)
  useEffect(() => { window.addEventListener('keydown', onKey, true); return () => window.removeEventListener('keydown', onKey, true) }, [])
  useEffect(() => {
    if (!contest) return
    const left = contest.startedAt + contest.minutes * 60000 - Date.now(), t = setTimeout(() => void endContest(false), Math.max(0, left) + 300)
    return () => clearTimeout(t)
  }, [contest])

  // the editor is loaded as soon as the home page is drawn, or at once if a question is opened earlier
  useEffect(() => { if (view === 'work') setWork(true); else if (!work) { const t = requestIdleCallback(() => setWork(true), { timeout: 600 }); return () => cancelIdleCallback(t) } }, [view, work])
  return (
    <div className="app">
      <TopBar />
      {work && <Suspense fallback={view === 'work' ? <main className="work" /> : null}><Work /></Suspense>}
      {view !== 'work' && <Pages />}
      <StatusBar />
      {notice && <div className="notice" role="status">{notice}</div>}
    </div>
  )
}

import { go, updateSettings, useCursor, chooseEngine, useParts } from '../store'
import { Menu } from './Menu'

/** The left side stays empty unless something needs attention. */
export function StatusBar() {
  const s = useParts('view', 'settings', 'engine', 'qid'), work = s.view === 'work', v = s.settings, e = s.engine
  return (
    <footer className="status">
      {e && !e.found && <button type="button" className="warn" onClick={() => go('setup')}>MATLAB ya da Octave bulunamadı</button>}
      {!e && <span className="passive">Motor hazırlanıyor</span>}
      {work && !v.leftOpen && <button type="button" title="Ctrl+B" onClick={() => void updateSettings({ leftOpen: true })}>Görev panelini göster</button>}
      {work && !v.bottomOpen && <button type="button" title="Ctrl+J" onClick={() => void updateSettings({ bottomOpen: true })}>Terminali göster</button>}
      {work && v.workspace !== 'main' && <button type="button" title="Çalışma alanı" onClick={() => go('settings')}>Alan: {v.workspace}</button>}
      <span className="grow" />
      {work && <>
        <Cursor />
        <Menu label="Girinti miktarı" up align="right" button={`Boşluklar: ${v.tabSize}`}>{close => <ul className="pick small">{([2, 4, 8] as const).map(n => <li key={n}><button type="button" data-current={n === v.tabSize || undefined} onClick={() => { close(); void updateSettings({ tabSize: n }) }}>{n} boşluk</button></li>)}</ul>}</Menu>
        <span>UTF-8</span>
        {e?.found && <Menu label="Motor" up align="right" button={e.name}>{close => <ul className="pick small">{e.all.map(c => <li key={c.path}><button type="button" title={c.path} data-current={c.path === e.path || undefined} onClick={() => { close(); if (c.path !== e.path) void chooseEngine(c) }}>{c.name}</button></li>)}</ul>}</Menu>}
      </>}
    </footer>
  )
}

function Cursor() { const c = useCursor(); return <span>Satır {c.line}, Sütun {c.column}</span> }

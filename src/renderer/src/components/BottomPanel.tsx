import { ChevronDown, CircleAlert, Maximize2, Minimize2, Trash2 } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { shell } from '../lib/shell'
import { took } from '../lib/text'
import { VERDICTS } from '@shared/types'
import { editor, question, updateSettings, useParts, useStore, type BottomTab } from '../store'

export function BottomPanel() {
  const s = useParts('bottomTab', 'bottomMax', 'qid', 'results', 'problems', 'images'), tab = s.bottomTab, r = s.results[s.qid], p = s.problems[s.qid]
  const T = ({ id, children }: { id: BottomTab; children: string }) => <button type="button" role="tab" aria-selected={tab === id} onClick={() => useStore.setState({ bottomTab: id })}>{children}</button>
  const clear = (): void => { shell.clear(); shell.term.focus() }
  return (
    <section className="bottom" aria-label="Terminal paneli">
      <div className="tabs" role="tablist">
        <T id="terminal">Terminal</T>
        <T id="vars">Değişkenler</T>
        {(question(s).type === 'plot' || !!s.images[s.qid] || tab === 'figure') && <T id="figure">Grafik</T>}
        {(!!r?.tests.length || tab === 'tests') && <T id="tests">Test sonuçları</T>}
        {(!!p || tab === 'errors') && <T id="errors">Hatalar</T>}
        <span className="grow" />
        <span className="tools">
          <button type="button" className="icon" aria-label="Temizle" title="Terminali temizle" onClick={clear}><Trash2 size={16} strokeWidth={1.8} /></button>
          <button type="button" className="icon" aria-label={s.bottomMax ? 'Küçült' : 'Büyüt'} title={s.bottomMax ? 'Küçült' : 'Büyüt'} onClick={() => useStore.setState({ bottomMax: !s.bottomMax })}>{s.bottomMax ? <Minimize2 size={16} strokeWidth={1.8} /> : <Maximize2 size={16} strokeWidth={1.8} />}</button>
          <button type="button" className="icon" aria-label="Terminali gizle" title="Gizle (Ctrl+J)" onClick={() => void updateSettings({ bottomOpen: false })}><ChevronDown size={18} strokeWidth={1.8} /></button>
        </span>
      </div>
      <Term hidden={tab !== 'terminal'} />
      {tab === 'vars' && <Variables />}
      {tab === 'figure' && <Figure />}
      {tab === 'tests' && <Tests />}
      {tab === 'errors' && <Errors />}
    </section>
  )
}

function Term({ hidden }: { hidden: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => shell.mount(ref.current!), [])
  return <div className="term" hidden={hidden}><div ref={ref} /></div>
}

/** The workspace after the last run, like the Workspace panel of MATLAB. */
function Variables() {
  const list = useStore(s => s.vars[s.qid])
  if (!list) return <div className="pane passive">Kodu çalıştırınca değişkenler burada görünür.</div>
  if (!list.length) return <div className="pane passive">Çalışma alanında değişken yok.</div>
  return (
    <div className="pane">
      <table className="list"><thead><tr><th>Ad</th><th>Boyut</th><th>Tür</th><th>Değer</th></tr></thead>
        <tbody>{list.map(v => <tr key={v.name}><td><code>{v.name}</code></td><td className="num">{v.size}</td><td className="num">{v.type}</td><td><code>{v.value}</code></td></tr>)}</tbody></table>
    </div>
  )
}

function Figure() {
  const src = useStore(s => s.images[s.qid])
  return src ? <div className="pane"><img src={src} alt="Çizilen grafik" style={{ maxWidth: '100%', maxHeight: '100%', display: 'block' }} /></div> : <div className="pane passive">Kodu çalıştırınca grafik burada görünür.</div>
}

function Tests() {
  const r = useStore(s => s.results[s.qid])
  if (!r?.tests.length) return <div className="pane passive">Henüz test sonucu yok.</div>
  return (
    <div className="pane">
      <p className="sum"><b className={r.verdict === 'Accepted' ? 'ok' : 'bad'}>{VERDICTS[r.verdict]}</b>Geçen test: {r.passed}/{r.total}<span>Süre: {took(r.timeMs)}</span></p>
      {r.tests.map(t => {
        const ok = t.verdict === 'Accepted'
        return (
          <details key={t.index} open={!ok} className="test">
            <summary><span>Test {t.index}{t.hidden && <em>gizli</em>}</span><span className={ok ? 'ok' : 'bad'}>{VERDICTS[t.verdict]}</span><small>{took(t.timeMs)}</small></summary>
            {t.explain && <p className="warn">{t.explain}</p>}
            {t.hidden ? (!t.explain && <p className="passive">{ok ? 'Gizli testlerin içeriği gösterilmez.' : 'Gizli testin değerleri gösterilmez. Kodun başka sayılarla da doğru mu, kendin dene.'}</p>)
              : <div className="cmp">{([['Hazır gelen', t.input], ['Beklenen', t.expected], ['Senin sonucun', t.actual]] as const).map(([k, v]) => <div key={k}><small>{k}</small><pre>{v || '(yok)'}</pre></div>)}</div>}
          </details>
        )
      })}
    </div>
  )
}

function Errors() {
  const p = useStore(s => s.problems[s.qid])
  if (!p) return <div className="pane passive">Hata yok.</div>
  return (
    <div className="pane">
      {p.diagnostics.map((d, i) => (
        <button type="button" className="diag" key={i} onClick={() => { if (d.line) editor.goto(d.line, d.column) }}>
          <CircleAlert size={16} className="bad" />
          <span>{d.line > 0 && <b>{d.line}. satır</b>}{d.tr ?? 'Motorun iletisini oku:'}<code>{d.message}</code></span>
        </button>
      ))}
      <details className="raw"><summary>Motorun özgün iletisi</summary><pre>{p.raw}</pre></details>
    </div>
  )
}

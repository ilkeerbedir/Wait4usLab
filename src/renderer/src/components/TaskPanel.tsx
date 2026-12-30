import { Bookmark, BookOpen, Check, ChevronDown, ChevronLeft, ChevronRight, Lightbulb } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { isAnswerType, type PublicQuestion, type Target } from '@shared/types'
import { clock, Code, Inline, Text } from '../lib/text'
import { contestOf, currentList, neighbour, nextHint, open, openLesson, partOf, question, solved as isSolved, startTimer, stateOf, step, toggleBookmark, track, useParts, useStore } from '../store'

export const levelClass = { Kolay: 'ok', Orta: 'warn', Zor: 'bad' } as const

export function TaskPanel() {
  const tab = useStore(s => s.leftTab), q = useStore(question), marked = useStore(s => stateOf(s, s.qid).bookmarked)
  const prev = useStore(s => neighbour(-1, s)), next = useStore(s => neighbour(1, s))
  const setTab = (leftTab: 'task' | 'notes'): void => useStore.setState({ leftTab })
  return (
    <section className="task-panel" aria-label="Görev paneli">
      <div className="tabs" role="tablist">
        <button type="button" role="tab" aria-selected={tab === 'task'} onClick={() => setTab('task')}>Görev</button>
        <button type="button" role="tab" aria-selected={tab === 'notes'} onClick={() => setTab('notes')}>Notlarım</button>
        <span className="grow" />
        <button type="button" className="icon" aria-pressed={marked} aria-label={marked ? 'Yer imini kaldır' : 'Yer imi ekle'} title={marked ? 'Yer imini kaldır' : 'Yer imi ekle'} onClick={() => void toggleBookmark()}><Bookmark size={21} strokeWidth={1.8} fill={marked ? 'currentColor' : 'none'} /></button>
      </div>
      {tab === 'task' ? <Task key={q.id} q={q} /> : <Notes key={q.id} id={q.id} />}
      <nav className="foot" aria-label="Sorular arası gezinme">
        <button type="button" disabled={!prev} title="Önceki soru (Alt+Sol)" onClick={() => step(-1)}><ChevronLeft size={17} />Önceki</button>
        <button type="button" disabled={!next} title="Sonraki soru (Alt+Sağ)" onClick={() => step(1)}>Sonraki<ChevronRight size={17} /></button>
      </nav>
    </section>
  )
}

/** Short statements stay in one piece, a line only ends between them. */
const Statements = ({ children }: { children: string }) => <>{children.split(/(?<=; )(?![^[]*\])/).map((x, i) => <span key={i} style={{ display: 'inline-block' }}>{x}</span>)}</>

function Task({ q }: { q: PublicQuestion }) {
  const s = useParts('qid', 'states', 'contests', 'questions', 'reveals'), list = currentList(s), pad = (n: number): string => String(n).padStart(2, '0'), contest = !!contestOf(s), solved = isSolved(s, q.id) && !contest, r = s.reveals[q.id]
  const extra = track(s, q.topicId, true).filter(x => !isSolved(s, x.id)), done = solved && !q.extra && extra.length > 0 && list.every(x => isSolved(s, x.id))
  return (
    <div className="task">
      <div className="meta"><span className="no">{pad(list.indexOf(q) + 1)} / {pad(list.length)}</span><i>•</i><span className={levelClass[q.difficulty]}>{q.difficulty}</span></div>
      <h1><Inline>{q.title}</Inline>{solved && <Check className="ok" size={20} aria-label="Çözüldü" />}</h1>
      <div className="body"><Text>{q.body}</Text></div>
      {q.minutes && <Clock q={q} />}
      {q.input && <><h2>Verilenler</h2><div className="body"><Text>{q.input}</Text></div></>}
      {q.output && <><h2>İstenen</h2><div className="body"><Text>{q.output}</Text></div></>}
      {!!q.constraints?.length && <><h2>Kısıtlar</h2>{q.constraints.map(c => <div key={c} className="limit">{c}</div>)}</>}
      {!!q.examples?.length && (
        <><h2>Örnekler</h2><table className="ex"><thead><tr><th>Girdi</th><th>Çıktı</th></tr></thead><tbody>{q.examples.map((e, i) => <tr key={i}><td>{e.in ? <Statements>{e.in}</Statements> : <span className="passive">yok</span>}</td><td>{e.out}</td></tr>)}</tbody></table></>
      )}
      {isAnswerType(q.type) && <Answer q={q} solved={solved} />}
      {!contest && <Lesson q={q} />}
      {!contest && <Hints q={q} />}
      {solved && r && <><h2>Neden?</h2><div className="body"><Text>{r.why}</Text></div>{r.solution && <Solution>{r.solution}</Solution>}{q.targets && <><h2>Aynı fikir, gerçek soru</h2><Targets list={q.targets} /></>}</>}
      {done && <><h2>Ek alıştırma</h2><p className="body">Bu konunun ana soruları bitti. Pekiştirmek istersen {extra.length} ek alıştırma var, istemezsen sonraki konuya geç.</p><button type="button" className="link" onClick={() => void open(extra[0].id)}>Ek alıştırmalara geç</button></>}
    </div>
  )
}

/** Links to the real problems, opened in the browser. */
export const Targets = ({ list }: { list: Target[] }) => <ul className="targets">{list.map(t => <li key={t.url}><button type="button" className="link" title={t.url} onClick={() => void window.api.openTarget(t.url)}>{t.name}</button><small>{t.site}, {t.level}</small></li>)}</ul>

function Solution({ children }: { children: string }) {
  const [on, setOn] = useState(false)
  return <div className="fold"><button type="button" aria-expanded={on} onClick={() => setOn(!on)}><ChevronDown size={18} className={on ? 'flip' : ''} /><b>Referans çözüm</b></button>{on && <Code>{children.trimEnd()}</Code>}</div>
}

function Answer({ q, solved }: { q: PublicQuestion; solved: boolean }) {
  const s = useParts('states', 'answers', 'answerResult'), value = s.answers[q.id] ?? (solved ? stateOf(s, q.id).answer ?? '' : ''), result = s.answerResult[q.id]
  const change = (v: string): void => useStore.setState(x => ({ answers: { ...x.answers, [q.id]: v }, answerResult: Object.fromEntries(Object.entries(x.answerResult).filter(([k]) => k !== q.id)) }))
  return (
    <>
      <h2>{q.options ? 'Cevabın' : 'Tahminin'}</h2>
      {q.options
        ? <div className="opts" role="radiogroup" aria-label="Cevabın">{q.options.map((o, i) => <button type="button" key={i} role="radio" aria-checked={value === String(i)} disabled={solved} onClick={() => change(String(i))}><i /><span><Inline>{o}</Inline></span></button>)}</div>
        : <textarea className="guess" rows={3} value={value} readOnly={solved} spellCheck={false} aria-label="Tahminin" placeholder="Kodun ekrana yazacağı metin" onChange={e => change(e.target.value)} />}
      {result === 'no' && <p className="verdict bad">Yanlış. Kodu satır satır, değişkenlerin değerini kâğıda yazarak izle. Takılırsan ipucunu aç.</p>}
      {(result === 'ok' || solved) && <p className="verdict ok">Doğru. Sağdaki kodu artık değiştirip çalıştırabilirsin.</p>}
    </>
  )
}

/** The lesson part about the question's subtopic, so it can be read next to the code. */
function Lesson({ q }: { q: PublicQuestion }) {
  const [on, setOn] = useState(false), s = useParts('lessons'), n = partOf(s, q), part = s.lessons.find(l => l.id === q.topicId)?.parts[n - 1]
  if (!part) return null
  return (
    <div className="fold read">
      <button type="button" aria-expanded={on} onClick={() => setOn(!on)}><ChevronDown size={18} className={on ? 'flip' : ''} /><BookOpen size={20} strokeWidth={1.8} /><b>Anlatım</b><span className="passive">{part.title}</span></button>
      {on && <div className="body"><Text>{part.body}</Text><button type="button" className="link" onClick={() => openLesson(q.topicId, n, true)}>Konu anlatımlarında aç</button></div>}
    </div>
  )
}

function Hints({ q }: { q: PublicQuestion }) {
  const [on, setOn] = useState(false), shown = useStore(s => s.hints[q.id]) ?? []
  const toggle = (): void => { setOn(!on); if (!on && !shown.length) void nextHint() }
  return (
    <div className="fold hint">
      <button type="button" aria-expanded={on} onClick={toggle}><ChevronDown size={18} className={on ? 'flip' : ''} /><Lightbulb size={23} strokeWidth={1.8} className="bulb" /><b>İpucu</b></button>
      {on && <><ol>{shown.map((h, i) => <li key={i}><Inline>{h}</Inline></li>)}</ol>{shown.length > 0 && shown.length < q.hintCount && <button type="button" className="link" onClick={() => void nextHint()}>Sonraki ipucu ({shown.length}/{q.hintCount})</button>}</>}
    </div>
  )
}

function Clock({ q }: { q: PublicQuestion }) {
  const end = useStore(s => s.deadline[q.id]), [now, setNow] = useState(Date.now())
  useEffect(() => { if (!end) return; setNow(Date.now()); const t = setInterval(() => setNow(Date.now()), 500); return () => clearInterval(t) }, [end])
  const left = end ? Math.max(0, Math.ceil((end - now) / 1000)) : q.minutes! * 60
  return <p className="clock"><b className={end && !left ? 'bad' : ''}>{clock(left)}</b>{!end ? <button type="button" className="link" onClick={() => startTimer(q)}>Süreyi başlat</button> : !left && 'Süre doldu. Çözmeye devam edebilirsin.'}</p>
}

function Notes({ id }: { id: string }) {
  const [text, setText] = useState<string | null>(null), latest = useRef<string | null>(null)
  useEffect(() => { let on = true; void window.api.note(id).then(t => { if (on) setText(t) }); return () => { on = false; if (latest.current !== null) void window.api.saveNote(id, latest.current) } }, [id])
  useEffect(() => { if (latest.current === null) return; const t = setTimeout(() => { void window.api.saveNote(id, latest.current!); latest.current = null }, 500); return () => clearTimeout(t) }, [id, text])
  return <textarea className="notes" value={text ?? ''} disabled={text === null} spellCheck={false} aria-label="Notların" placeholder="Bu soruda ne öğrendin? Neyi yanlış anladın?" onChange={e => { latest.current = e.target.value; setText(e.target.value) }} />
}

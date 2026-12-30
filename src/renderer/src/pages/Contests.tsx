import { useEffect, useState } from 'react'
import { contestEnd, contestSolved, type Contest, type Difficulty, type QuestionType } from '@shared/types'
import { levelClass } from '../components/TaskPanel'
import { clock, Inline } from '../lib/text'
import { activeContest, endContest, findQuestion, open, solved, startContest, useStore } from '../store'

/** Repairing or completing given code is practice, not a contest problem. */
const CONTEST_TYPES: QuestionType[] = ['script', 'function', 'plot', 'vectorize', 'timed']
const RANK: Record<Difficulty, number> = { Kolay: 0, Orta: 1, Zor: 2 }

export function Contests() {
  const s = useStore(), active = activeContest(s), past = s.contests.filter(c => c.endedAt !== null)
  return (
    <>
      <h1>Yarışma modu</h1>
      {active ? <Running c={active} /> : <Setup />}
      {past.length > 0 && <><h2>Geçmiş yarışmalar</h2>{past.map(c => <Past key={c.id} c={c} />)}</>}
    </>
  )
}

function Setup() {
  const s = useStore(), [minutes, setMinutes] = useState(60), [count, setCount] = useState(3), [level, setLevel] = useState<Difficulty | ''>(''), [fresh, setFresh] = useState(true)
  const started = new Set(s.questions.filter(q => solved(s, q.id)).map(q => q.topicId)), [known, setKnown] = useState(started.size > 0)
  const pool = s.questions.filter(q => CONTEST_TYPES.includes(q.type) && (!known || started.has(q.topicId)) && (!level || q.difficulty === level) && (!fresh || !solved(s, q.id))), n = Math.min(count, pool.length)
  const begin = (): void => {
    const p = pool.map(q => ({ q, r: Math.random() })).sort((a, b) => a.r - b.r).slice(0, n).map(x => x.q).sort((a, b) => RANK[a.difficulty] - RANK[b.difficulty])
    void startContest(minutes, p.map(q => q.id))
  }
  const Pick = <T extends string | number>({ name, value, set, items }: { name: string; value: T; set: (v: T) => void; items: [T, string][] }) =>
    <div className="set"><div>{name}</div><div className="choice" role="radiogroup" aria-label={name}>{items.map(([v, l]) => <button type="button" key={l} role="radio" aria-checked={v === value} onClick={() => set(v)}>{l}</button>)}</div></div>
  return (
    <>
      <p className="note">Sorular rastgele seçilir ve boş kodla açılır. Süre bitene kadar ipucu, açıklama ve referans çözüm kapalıdır.</p>
      <Pick name="Süre" value={minutes} set={setMinutes} items={[[30, '30 dk'], [60, '1 sa'], [120, '2 sa'], [300, '5 sa']]} />
      <Pick name="Soru sayısı" value={count} set={setCount} items={[[3, '3'], [5, '5'], [8, '8'], [12, '12']]} />
      <Pick name="Zorluk" value={level} set={setLevel} items={[['', 'Karışık'], ['Kolay', 'Kolay'], ['Orta', 'Orta'], ['Zor', 'Zor']]} />
      <Pick name="Konular" value={known ? 1 : 0} set={v => setKnown(v === 1)} items={[[1, 'Soru çözdüğüm konular'], [0, 'Bütün konular']]} />
      <Pick name="Sorular" value={fresh ? 1 : 0} set={v => setFresh(v === 1)} items={[[1, 'Yalnızca çözmediklerim'], [0, 'Hepsi']]} />
      <p className="start"><button type="button" className="check" disabled={!n} onClick={begin}>Yarışmayı başlat</button><span className="passive">{!n ? 'Bu seçime uyan kod sorusu yok.' : n < count ? `Bu seçime uyan ${n} soru var, yarışma ${n} soruyla başlar.` : `${pool.length} soruluk havuzdan ${n} soru gelecek.`}</span></p>
    </>
  )
}

function Running({ c }: { c: Contest }) {
  const [now, setNow] = useState(Date.now()), [sure, setSure] = useState(false), solvedCount = contestSolved(c)
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t) }, [])
  return (
    <>
      <dl className="figures"><div><dt>Kalan süre</dt><dd>{clock(Math.max(0, Math.ceil((contestEnd(c) - now) / 1000)))}</dd></div><div><dt>Çözülen</dt><dd>{solvedCount}<small>/ {c.entries.length}</small></dd></div><div><dt>Yanlış deneme</dt><dd>{c.entries.reduce((n, e) => n + e.wrong, 0)}</dd></div></dl>
      <Entries c={c} />
      <p className="start">{sure ? <><button type="button" className="check" onClick={() => void endContest(true)}>Evet, bitir</button><button type="button" className="link" onClick={() => setSure(false)}>Vazgeç</button></> : <button type="button" className="plain" onClick={() => setSure(true)}>Yarışmayı bitir</button>}</p>
    </>
  )
}

function Entries({ c }: { c: Contest }) {
  const s = useStore()
  return (
    <table className="list"><tbody>{c.entries.map((e, i) => {
      const q = findQuestion(s, e.question)
      return <tr key={e.question}><td className="num">{String.fromCharCode(65 + i)}</td><td>{q ? <button type="button" className="link" onClick={() => void open(q.id)}><Inline>{q.title}</Inline></button> : e.question}</td><td>{q && <span className={levelClass[q.difficulty]}>{q.difficulty}</span>}</td><td className="num">{e.wrong ? `${e.wrong} yanlış` : ''}</td><td className="num">{e.solvedAt !== null ? <span className="ok">{Math.floor((e.solvedAt - c.startedAt) / 60000)}. dakikada çözüldü</span> : <span className="passive">çözülmedi</span>}</td></tr>
    })}</tbody></table>
  )
}

function Past({ c }: { c: Contest }) {
  return <details className="test"><summary><span>{new Date(c.startedAt).toLocaleString('tr', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}</span><span>{contestSolved(c)}/{c.entries.length} çözüldü</span><small>süre {c.minutes} dk</small></summary><Entries c={c} /></details>
}

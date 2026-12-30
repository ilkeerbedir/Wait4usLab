import { Bookmark, Check } from 'lucide-react'
import { useEffect, useState } from 'react'
import { QUESTION_TYPES, type Note } from '@shared/types'
import { levelClass } from '../components/TaskPanel'
import { dayKey, Inline } from '../lib/text'
import { findQuestion, open, solved, stateOf, toggleBookmark, topicOf, useStore } from '../store'

export function QuestionRows({ ids, extra }: { ids: string[]; extra?: (id: string) => string }) {
  const s = useStore()
  return (
    <ul className="rows">{ids.map(id => {
      const q = findQuestion(s, id), st = stateOf(s, id)
      return q && (
        <li key={id}>
          <button type="button" className="row" onClick={() => void open(id)}><span className="name"><Inline>{q.title}</Inline>{solved(s, id) && <Check size={15} className="ok" aria-label="Çözüldü" />}</span><span>{topicOf(s, q.topicId).tr}</span><span>{extra ? extra(id) : QUESTION_TYPES[q.type]}</span><span className={levelClass[q.difficulty]}>{q.difficulty}</span></button>
          <button type="button" className="icon" aria-pressed={st.bookmarked} aria-label={st.bookmarked ? 'Yer imini kaldır' : 'Yer imi ekle'} onClick={() => void toggleBookmark(id)}><Bookmark size={16} fill={st.bookmarked ? 'currentColor' : 'none'} /></button>
        </li>)
    })}</ul>
  )
}

export function Saved() {
  const s = useStore(), ids = s.questions.filter(q => stateOf(s, q.id).bookmarked).map(q => q.id)
  return <><h1>Kaydedilen sorular</h1>{ids.length ? <QuestionRows ids={ids} /> : <p className="note">Kaydedilen soru yok. Görev panelindeki yer imi simgesiyle bir soruyu buraya ekleyebilirsin.</p>}</>
}

export function Wrong() {
  const s = useStore(), today = dayKey(new Date()), all = s.questions.filter(q => stateOf(s, q.id).wrong > 0).sort((a, b) => stateOf(s, b.id).wrong - stateOf(s, a.id).wrong).map(q => q.id)
  const open = all.filter(id => !solved(s, id)), later = all.filter(id => solved(s, id))
  const extra = (id: string): string => { const x = stateOf(s, id); return `${x.wrong} yanlış` + (x.due ? x.due <= today ? ', bugün tekrar' : `, tekrar ${x.due.slice(8)}.${x.due.slice(5, 7)}` : '') }
  return (
    <>
      <h1>Yanlış yapılan sorular</h1>
      {!all.length && <p className="note">Yanlış denemen yok. Yanlış yaptığın sorular burada toplanır, 1, 3, 7 ve 21 gün sonra ana sayfada yeniden karşına çıkar.</p>}
      {open.length > 0 && <><h2>Henüz çözülmedi</h2><QuestionRows ids={open} extra={extra} /></>}
      {later.length > 0 && <><h2>Sonradan çözüldü</h2><QuestionRows ids={later} extra={extra} /></>}
    </>
  )
}

export function Notes() {
  const s = useStore(), [list, setList] = useState<Note[] | null>(null), [find, setFind] = useState('')
  useEffect(() => { void window.api.notes().then(setList) }, [])
  const low = (t: string): string => t.toLocaleLowerCase('tr'), shown = (list ?? []).map(n => ({ n, q: findQuestion(s, n.question) })).filter(x => x.q && low(x.q.title + ' ' + x.n.body).includes(low(find)))
  return (
    <>
      <h1>Notlarım</h1>
      {list?.length === 0 && <p className="note">Not yok. Bir soruyu açıp Notlarım sekmesine yazdıkların burada toplanır.</p>}
      {!!list?.length && <input className="find" type="search" value={find} placeholder="Notlarda ara" aria-label="Notlarda ara" onChange={e => setFind(e.target.value)} />}
      {shown.map(({ n, q }) => <article className="note-item" key={n.question}><header><button type="button" className="link" onClick={() => { void open(q!.id).then(() => useStore.setState({ leftTab: 'notes' })) }}><Inline>{q!.title}</Inline></button><small>{topicOf(s, q!.topicId).tr}, {new Date(n.updated).toLocaleDateString('tr', { day: 'numeric', month: 'long' })}</small></header><p>{n.body}</p></article>)}
      {!!list?.length && !shown.length && <p className="note">Eşleşen not yok.</p>}
    </>
  )
}

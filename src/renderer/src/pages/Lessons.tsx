import { useEffect, useRef } from 'react'
import { Targets } from '../components/TaskPanel'
import { Text } from '../lib/text'
import { firstOpen, go, open, openLesson, question, topicOf, topicQuestions, useStore } from '../store'

export function Lessons() {
  const s = useStore(), l = s.lessons.find(x => x.id === s.lesson) ?? s.lessons[0], top = useRef<HTMLDivElement>(null)
  const n = l?.parts[s.lessonPart - 1] ? s.lessonPart : 0, part = l?.parts[n - 1]
  useEffect(() => { top.current?.closest('.page')?.scrollTo(0, 0); top.current?.querySelector('nav [aria-current]')?.scrollIntoView({ block: 'nearest' }) }, [l?.id, n])
  if (!l) return <><h1>Konu anlatımları</h1><p className="note">Konu anlatımı yok.</p></>
  const all = topicQuestions(s, l.id), qs = part ? all.filter(q => part.covers.includes(q.subtopic ?? '')) : all, next = l.parts[n]
  const targets = part ? [] : [...new Map(all.flatMap(q => q.targets ?? []).map(t => [t.url, t])).values()]
  const show = (id: string, p: number): void => openLesson(id, p, s.fromQuestion)
  return (
    <div className="lesson" ref={top}>
      <nav aria-label="Konular">{s.lessons.map(x => <div key={x.id}>
        <button type="button" aria-current={(x.id === l.id && !n) || undefined} aria-expanded={x.parts.length ? x.id === l.id : undefined} onClick={() => show(x.id, 0)}>{x.title}</button>
        {x.id === l.id && x.parts.map((p, i) => <button type="button" className="part" key={p.title} aria-current={i + 1 === n || undefined} onClick={() => show(x.id, i + 1)}>{p.title}</button>)}
      </div>)}</nav>
      <article>
        {s.fromQuestion && <button type="button" className="link back" onClick={() => go('work')}>Soruya dön: {question(s).title}</button>}
        <h1>{part ? part.title : l.title}</h1><p className="en">{part ? l.title : topicOf(s, l.id).en}</p>
        <Text>{(part ?? l).body}</Text>
        {!part && l.parts.length > 0 && <><h2>Bölümler</h2><ul className="parts">{l.parts.map((p, i) => <li key={p.title}><button type="button" className="link" onClick={() => show(l.id, i + 1)}>{p.title}</button></li>)}</ul></>}
        {qs.length > 0 && <button type="button" className="check" onClick={() => void open(firstOpen(s, qs))}>{part ? `Bu bölümün sorularını çöz (${qs.length})` : 'Bu konunun sorularını çöz'}</button>}
        {part && next && <p className="next">Sonraki bölüm: <button type="button" className="link" onClick={() => show(l.id, n + 1)}>{next.title}</button></p>}
        {targets.length > 0 && <><h2>Bu konudan sonra dene</h2><p>Konunun soruları bittiyse MATLAB Cody’de aynı fikirleri isteyen sorular bunlar.</p><Targets list={targets} /></>}
      </article>
    </div>
  )
}

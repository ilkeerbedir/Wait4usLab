import { useEffect, useState } from 'react'
import { QUESTION_TYPES, type Stats } from '@shared/types'
import { dayKey, duration, Inline, pct } from '../lib/text'
import { go, open, question, solved, stateOf, topicOf, track, useStore } from '../store'
import { QuestionRows } from './Lists'

export function Home() {
  const s = useStore(), [d, setD] = useState<Stats | null>(null)
  useEffect(() => { void window.api.stats().then(setD) }, [])
  const last = question(s), left = (l: typeof s.questions) => l.find(q => !solved(s, q.id)), next = solved(s, last.id) ? left(track(s, last.topicId, !!last.extra)) ?? left(s.questions.filter(q => !q.extra)) ?? left(s.questions) ?? last : last, topic = topicOf(s, next.topicId), list = track(s, topic.id, !!next.extra)
  const today = dayKey(new Date()), due = s.questions.filter(q => { const x = stateOf(s, q.id).due; return x && x <= today }), done = s.questions.filter(q => solved(s, q.id)).length
  const lastTopic = s.settings.lastQuestion ? topicOf(s, last.topicId).tr : 'Henüz yok'
  return (
    <>
      <section className="resume">
        <div><small>{topic.tr}, {list.indexOf(next) + 1}. {next.extra ? 'ek alıştırma' : 'soru'}</small><h1><Inline>{next.title}</Inline></h1><p>{QUESTION_TYPES[next.type]}, {next.difficulty}</p></div>
        <button type="button" className="check" onClick={() => void open(next.id)}>{s.settings.lastQuestion ? 'Çalışmaya devam et' : 'Çalışmaya başla'}</button>
      </section>
      <dl className="figures">
        <div><dt>Bugün</dt><dd>{duration(d?.todaySeconds ?? 0)}</dd></div>
        <div><dt>Tamamlanan soru</dt><dd>{done}</dd></div>
        <div><dt>Toplam ilerleme</dt><dd>{pct(done, s.questions.length)}</dd></div>
        <div><dt>Son çalışılan konu</dt><dd className="word">{lastTopic}</dd></div>
      </dl>
      <h2>Haftalık aktivite</h2>
      <Week days={d?.days ?? {}} />
      {due.length > 0 && <><h2>Bugün tekrar et</h2><QuestionRows ids={due.map(q => q.id)} /></>}
      {!s.settings.lastQuestion && <p className="note">İlk kez başlıyorsan önce konu anlatımını oku, sonra sorulara geç. <button type="button" className="link" onClick={() => go('lessons')}>Konu anlatımları</button></p>}
    </>
  )
}

/** Study time of the last seven days, today on the right. */
function Week({ days }: { days: Stats['days'] }) {
  const list = Array.from({ length: 7 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - 6 + i); return d }), sec = list.map(d => days[dayKey(d)]?.seconds ?? 0), max = Math.max(3600, ...sec)
  return <div className="week">{list.map((d, i) => <div key={i} title={`${d.toLocaleDateString('tr', { day: 'numeric', month: 'long' })}: ${duration(sec[i])}, ${days[dayKey(d)]?.solved ?? 0} soru çözüldü`}><span>{sec[i] >= 60 ? duration(sec[i]) : ''}</span><i style={{ height: (sec[i] / max) * 100 + '%' }} /><small>{d.toLocaleDateString('tr', { weekday: 'short' })}</small></div>)}</div>
}

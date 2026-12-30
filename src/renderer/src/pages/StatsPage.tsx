import { useEffect, useState } from 'react'
import type { Stats } from '@shared/types'
import { dayKey, duration, pct } from '../lib/text'
import { solved, stateOf, topicQuestions, useStore } from '../store'
import { Meter } from './Curriculum'
import { QuestionRows } from './Lists'

export function StatsPage() {
  const s = useStore(), [d, setD] = useState<Stats | null>(null)
  useEffect(() => { void window.api.stats().then(setD) }, [])
  if (!d) return <h1>İstatistikler</h1>
  const today = dayKey(new Date()), done = s.questions.filter(q => solved(s, q.id)).length, due = s.questions.filter(q => { const x = stateOf(s, q.id).due; return x && x <= today }).map(q => q.id)
  const topics = s.curriculum.filter(t => topicQuestions(s, t.id).length).map(t => ({ t, qs: topicQuestions(s, t.id), a: d.topics[t.id] ?? { attempts: 0, accepted: 0 } }))
  // a topic needs review when at least three attempts were made and fewer than 60 % of them were right
  const weak = topics.filter(x => x.a.attempts >= 3 && x.a.accepted / x.a.attempts < 0.6)
  const F = ({ name, children, sub }: { name: string; children: React.ReactNode; sub?: string }) => <div><dt>{name}</dt><dd>{children}{sub && <small>{sub}</small>}</dd></div>
  return (
    <>
      <h1>İstatistikler</h1>
      <dl className="figures">
        <F name="Çözülen soru" sub={`/ ${s.questions.length}`}>{done}</F>
        <F name="Doğru cevap oranı" sub={`${d.attempts} deneme`}>{pct(d.accepted, d.attempts)}</F>
        <F name="İlk denemede çözülen" sub={done ? pct(d.firstTry, done) : undefined}>{d.firstTry}</F>
        <F name="Ortalama çözüm süresi">{d.averageSolveSeconds === null ? '–' : d.averageSolveSeconds < 60 ? '1 dk altı' : duration(d.averageSolveSeconds)}</F>
      </dl>
      <dl className="figures">
        <F name="Bugün">{duration(d.todaySeconds)}</F><F name="Bu hafta">{duration(d.weekSeconds)}</F><F name="Toplam çalışma">{duration(d.totalSeconds)}</F><F name="Çalışılan gün">{Object.values(d.days).filter(x => x.seconds >= 60 || x.attempts).length}</F>
      </dl>
      <h2>Aktivite takvimi</h2>
      <Calendar days={d.days} />
      <h2>Konulara göre başarı</h2>
      <table className="list"><thead><tr><th>Konu</th><th>İlerleme</th><th className="num">Çözülen</th><th className="num">Deneme</th><th className="num">Doğru oranı</th></tr></thead><tbody>
        {topics.map(({ t, qs, a }) => { const n = qs.filter(q => solved(s, q.id)).length; return <tr key={t.id}><td><b>{t.tr}</b></td><td className="bar-cell"><Meter value={n / qs.length} /></td><td className="num">{n}/{qs.length}</td><td className="num">{a.attempts}</td><td className="num">{pct(a.accepted, a.attempts)}</td></tr> })}
      </tbody></table>
      <h2>Tekrar edilmesi gerekenler</h2>
      {weak.length > 0 && <p className="note">Doğru oranı %60’ın altında olan konular: {weak.map(x => x.t.tr).join(', ')}.</p>}
      {due.length > 0 ? <QuestionRows ids={due} /> : !weak.length && <p className="note">Şu an tekrar bekleyen konu ya da soru yok.</p>}
    </>
  )
}

/** One square per day for the last 53 weeks. Brighter means more study time. */
function Calendar({ days }: { days: Stats['days'] }) {
  const W = 53, end = new Date(), start = new Date(end); start.setDate(end.getDate() - ((end.getDay() + 6) % 7) - (W - 1) * 7)
  const cells: Date[] = []; for (const d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) cells.push(new Date(d))
  const level = (d: Date): number => { const x = days[dayKey(d)]; if (!x) return 0; const m = x.seconds / 60; return m >= 120 ? 4 : m >= 60 ? 3 : m >= 20 ? 2 : m >= 1 || x.attempts ? 1 : 0 }
  const label = (d: Date): string => { const x = days[dayKey(d)]; return d.toLocaleDateString('tr', { day: 'numeric', month: 'long', year: 'numeric' }) + (x ? `: ${duration(x.seconds)}, ${x.solved} soru çözüldü` : ': çalışma yok') }
  const months = Array.from({ length: W }, (_, w) => { const d = cells[w * 7]; return d.getDate() <= 7 ? d.toLocaleDateString('tr', { month: 'short' }) : '' })
  return (
    <div className="cal">
      <div className="months">{months.map((m, i) => <span key={i}>{m}</span>)}</div>
      <div className="grid">{cells.map(d => <i key={+d} className={'l' + level(d)} title={label(d)} />)}</div>
      <p><i className="l0" />çalışma yok<i className="l1" />20 dk altı<i className="l2" />20 dk<i className="l3" />1 sa<i className="l4" />2 sa ve üstü</p>
    </div>
  )
}

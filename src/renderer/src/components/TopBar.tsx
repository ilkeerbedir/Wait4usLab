import { Bookmark, Check, CodeXml, Settings } from 'lucide-react'
import { Fragment, useEffect, useState } from 'react'
import { contestEnd, QUESTION_TYPES } from '@shared/types'
import { clock, Inline } from '../lib/text'
import { activeContest, contestOf, currentList, firstOpen, get, go, isDone, open, question, solved, stateOf, topicOf, topicQuestions, track, useParts, useStore } from '../store'
import { PAGES } from '../pages/Pages'
import { Menu } from './Menu'

export function TopBar() {
  const s = useParts('view', 'qid', 'states', 'contests', 'questions'), q = question(s), topic = topicOf(s, q.topicId), list = currentList(s), work = s.view === 'work', contest = contestOf(s)
  const page = PAGES.find(p => p.id === s.view)
  return (
    <header className="top">
      <button type="button" className="brand" title="Ana sayfa" onClick={() => go('home')}><CodeXml size={32} strokeWidth={2.1} /><b>Wait4usLab</b></button>
      <i className="bar" />
      {!work ? <span className="crumb">{page?.name ?? 'Kurulum'}</span>
        : contest ? <button type="button" className="crumb" onClick={() => go('contest')}>Yarışma</button>
        : <><CourseMenu /><span className="slash">/</span><TopicMenu course={topic.course} name={topic.tr} /></>}
      <span className="grow" />
      <Remaining />
      {work
        ? <Menu className="count" label="Soru listesi" align="right" button={`${list.filter(x => isDone(s, x.id)).length} / ${list.length}`}>
            {close => <ul className="pick">{(contest ? [list] : [track(s, topic.id, false), track(s, topic.id, true)]).map((group, g) => <Fragment key={g}>{g > 0 && group.length > 0 && <li className="part">Ek alıştırma</li>}{group.map((x, i) => (
              <li key={x.id}><button type="button" data-current={x.id === q.id || undefined} onClick={() => { close(); void open(x.id) }}>
                <em>{String(i + 1).padStart(2, '0')}</em><span><Inline>{x.title}</Inline><small>{QUESTION_TYPES[x.type]}, {x.difficulty}</small></span>
                {stateOf(s, x.id).bookmarked && <Bookmark size={14} fill="currentColor" className="info" />}{isDone(s, x.id) && <Check size={16} className="ok" />}
              </button></li>))}</Fragment>)}</ul>}
          </Menu>
        : <span className="count">{s.questions.filter(x => solved(s, x.id)).length} / {s.questions.length}</span>}
      <button type="button" className="icon" aria-label="Ayarlar" title="Ayarlar (Ctrl+,)" onClick={() => go('settings')}><Settings size={23} strokeWidth={1.9} /></button>
    </header>
  )
}

function CourseMenu() {
  const s = useParts('qid', 'states', 'questions'), current = topicOf(s, question(s).topicId).course
  return (
    <Menu className="crumb" label="Kurs seç" button={s.courses.find(c => c.id === current)?.title}>
      {close => <ul className="pick">{s.courses.map(c => {
        const qs = s.questions.filter(q => !q.extra && topicOf(s, q.topicId).course === c.id)
        return <li key={c.id}><button type="button" disabled={!qs.length} data-current={c.id === current || undefined} onClick={() => { close(); void open(firstOpen(get(), qs)) }}><span>{c.title}<small>{s.curriculum.filter(t => t.course === c.id).length} konu</small></span><b>{qs.length ? `${qs.filter(q => solved(s, q.id)).length}/${qs.length}` : 'Soru yok'}</b></button></li>
      })}</ul>}
    </Menu>
  )
}

function TopicMenu({ course, name }: { course: string; name: string }) {
  const s = useParts('qid', 'states', 'questions'), current = question(s).topicId
  return (
    <Menu className="crumb" label="Konu seç" button={name}>
      {close => <ul className="pick">{s.curriculum.filter(t => t.course === course).map(t => {
        const qs = topicQuestions(s, t.id), path = track(s, t.id, false)
        return <li key={t.id}><button type="button" disabled={!qs.length} data-current={t.id === current || undefined} onClick={() => { close(); void open(firstOpen(get(), qs)) }}><em>{String(t.no).padStart(2, '0')}</em><span>{t.tr}<small>{t.en}</small></span><b>{qs.length ? `${path.filter(q => solved(s, q.id)).length}/${path.length}` : 'Soru yok'}</b></button></li>
      })}</ul>}
    </Menu>
  )
}

/** Time left in the running contest, visible on every page. */
function Remaining() {
  const c = useStore(activeContest), [, tick] = useState(0)
  useEffect(() => { if (!c) return; const t = setInterval(() => tick(n => n + 1), 1000); return () => clearInterval(t) }, [c])
  if (!c) return null
  const left = Math.max(0, Math.ceil((contestEnd(c) - Date.now()) / 1000))
  return <button type="button" className={'left' + (left < 300 ? ' warn' : '')} title="Yarışma sayfası" onClick={() => go('contest')}>{clock(left)}</button>
}

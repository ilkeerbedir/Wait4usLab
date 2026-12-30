import { firstOpen, open, openLesson, solved, topicQuestions, track, useStore } from '../store'

export function Curriculum() {
  const s = useStore()
  return (
    <>
      <h1>Müfredat</h1>
      <p className="note">Konuları sırayla bitir. Sağdaki sayı konunun ana sorularını gösterir, yanındaki ek alıştırmalar pekiştirmek içindir ve atlanabilir. Bir soru çözülünce, MATLAB Cody’de aynı fikri isteyen bir soru varsa bağlantısı çıkar.</p>
      {s.courses.map(c => (
        <section key={c.id}>
          <h2>{c.title}</h2>
          <table className="list"><tbody>{s.curriculum.filter(t => t.course === c.id).map(t => {
            const qs = topicQuestions(s, t.id), path = track(s, t.id, false), extra = track(s, t.id, true), count = (l: typeof qs): number => l.filter(q => solved(s, q.id)).length, n = count(path), e = count(extra), lesson = s.lessons.some(l => l.id === t.id)
            return (
              <tr key={t.id} className={qs.length ? '' : 'passive'}>
                <td className="num">{String(t.no).padStart(2, '0')}</td><td><b>{t.tr}</b><small>{t.en}</small></td>
                <td>{lesson && <button type="button" className="link" onClick={() => openLesson(t.id)}>Konu anlatımı</button>}</td>
                <td className="bar-cell">{path.length > 0 && <Meter value={n / path.length} />}</td><td className="num">{qs.length ? `${n}/${path.length}` : 'Soru yok'}</td><td className="num">{extra.length > 0 && `ek ${e}/${extra.length}`}</td>
                <td>{qs.length > 0 && <button type="button" className="link" onClick={() => void open(firstOpen(s, qs))}>{n + e === qs.length ? 'Tekrar aç' : n === path.length ? 'Ek alıştırma' : n ? 'Devam et' : 'Başla'}</button>}</td>
              </tr>)
          })}</tbody></table>
        </section>
      ))}
    </>
  )
}
export const Meter = ({ value }: { value: number }) => <i className="meter"><b style={{ width: value * 100 + '%' }} className={value >= 1 ? 'full' : ''} /></i>

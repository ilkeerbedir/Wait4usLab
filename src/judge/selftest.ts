// Tries all questions, answers and lesson examples on the installed engine and writes down what does not match.
import { squeeze } from '@shared/compare'
import { translate } from '@shared/diagnostics'
import { isAnswerType, type EngineInfo, type LessonPart, type Question, type SelfTestProgress } from '@shared/types'
import { check, run } from './check'
import { EngineFailure, type Engine } from './engine'

/** A small program that shows why the answer of a question is right. `out` is what it prints, `error` that it has to fail. */
export interface Proof { code: string; out?: string; error?: boolean }
export interface Checks { wrong: Record<string, string[]>; proof: Record<string, Proof[]>; /** a second solution that reaches the same result on another way */ second: Record<string, string> }
export interface LessonText { id: string; title: string; body: string; parts: LessonPart[] }
export interface SelfTestInput { questions: Question[]; samples: Question[]; checks: Checks; lessons: LessonText[]; appVersion: string }
export interface Finding { area: 'soru' | 'cevap' | 'anlatım' | 'hata iletisi' | 'motor'; id: string; what: string; detail: string }

/** Typical mistakes. The report shows the engine's own words, `want` is a part of the Turkish explanation. */
export const PROBES: [name: string, code: string, want: RegExp][] = [
  ['tanımsız ad', 'x = 3;\ny = x + olmayan;', /tanımlı değil/],
  ['büyük harf', 'Alan = 3;\ny = alan + 1;', /Büyük ve küçük harf/],
  ['toplamada boyut', 'a = [1 2 3] + [1 2];', /Boyutlar uyuşmuyor/],
  ['matris çarpımı', 'a = [1 2 3] * [4 5 6];', /\.\*/],
  ['birleştirmede boyut', 'a = [1 2 3; 4 5];', /Köşeli parantez/],
  ['atamada boyut', 'a = 1:4;\na(1:2) = [1 2 3];', /iki yanındaki/],
  ['sınır dışı indeks', 'a = [4 5 6];\nb = a(5);', /sınırını aştın/],
  ['sınır dışı sütun', 'a = [1 2; 3 4];\nb = a(1, 3);', /sınırını aştın/],
  ['sıfır indeks', 'a = [4 5 6];\nb = a(0);', /1’den başlanır/],
  ['eksik end', 'x = 3;\nif x > 2\n    y = 1;\n', /end eksik/],
  ['fazla end', 'x = 3;\nend\n', /end/],
  ['açık parantez', 'x = (3 + 4;\ny = 2;', /kapanmamış/],
  ['açık köşeli parantez', 'x = [1 2 3;\ny = 2;', /kapanmamış/],
  ['açık tırnak', "x = 'merhaba;\ny = 2;", /Tırnak/],
  ['koşulda tek eşittir', 'x = 3;\nif x = 3\n    y = 1;\nend', /==/],
  ['ters atama', '5 = x;', /==|soluna/],
  ['eksik işlem', 'x = 3 4;', /./],
  ['çarpı unutuldu', 'x = 2;\ny = 3x;', /./],
  ['boş işlem', 'x = 3 + ;', /./],
  ['Türkçe harfli ad', 'yaş = 3;', /Türkçe harf/],
  ['eksik değer', 'x = sqrt();', /eksik/],
  ['fazla değer', 'x = sqrt(1, 2);', /fazla|çok/],
  ['input', "x = input('Sayı: ');", /input burada çalışmaz/],
  ['kare olmayan', 'x = inv([1 2 3]);', /kare/],
  ['olmayan alan', 's.a = 1;\nx = s.b;', /./]
]

const pieces = (text: string): { lang: string; text: string }[] => [...text.matchAll(/^```(\w*)\n([\s\S]*?)^```$/gm)].map(m => ({ lang: m[1], text: m[2] }))
export interface Example { id: string; code: string; out: string | null; error: boolean; files: Record<string, string> }
/** Code blocks of the lessons with the output that is printed below them. A block that starts with "function" is a file of its own, the blocks after it in the same part call it. */
export function examples(lessons: LessonText[]): Example[] {
  return lessons.flatMap(l => [{ title: 'genel', body: l.body }, ...l.parts].flatMap(p => {
    const b = pieces(p.body), files: Record<string, string> = {}
    return b.flatMap((x, i): Example[] => {
      const name = x.text.match(/^function\b(?:[^=(\n]*=)?\s*(\w+)/)?.[1]
      if (x.lang === 'matlab' && name) { files[name + '.m'] = x.text; return [] }
      return x.lang === 'matlab' || x.lang === 'hatali' ? [{ id: `${l.id}, ${p.title}, ${i + 1}. blok`, code: x.text, out: b[i + 1]?.lang === 'cikti' ? b[i + 1].text : null, error: x.lang === 'hatali', files: { ...files } }] : []
    })
  }))
}

export interface SelfTestResult { findings: Finding[]; probes: { name: string; message: string; tr: string | null; ok: boolean }[]; counts: Record<string, number>; times: number[]; restarts: number[] }

/** `revive` returns a running engine and starts a new one when the last run ended it. */
export async function selfTest(input: SelfTestInput, revive: () => Promise<Engine>, onProgress: (p: SelfTestProgress) => void = () => {}): Promise<SelfTestResult> {
  const findings: Finding[] = [], probes: SelfTestResult['probes'] = [], times: number[] = [], restarts: number[] = [], counts: Record<string, number> = {}
  const add = (area: Finding['area'], id: string, what: string, detail = ''): void => { findings.push({ area, id, what, detail: detail.trim() }) }
  const all = [...input.questions, ...input.samples], second = input.checks.second ?? {}, blocks = examples(input.lessons), tasks: (() => Promise<void>)[] = []
  const task = (area: Finding['area'], id: string, f: () => Promise<void>): void => {
    counts[area] = (counts[area] ?? 0) + 1
    tasks.push(async () => { try { await f() } catch (e) { add(area, id, 'sınama yarıda kaldı', (e as Error).message); if (!(e instanceof EngineFailure)) throw e } })
  }

  for (const q of all.filter(q => !isAnswerType(q.type))) task('soru', q.id, async () => {
    const t0 = performance.now(), r = await check(await revive(), q, q.solution!, false)
    times.push(Math.round(performance.now() - t0))
    if (r.verdict !== 'Accepted') add('soru', q.id, 'referans çözüm geçmedi: ' + r.verdict, [r.explain, r.problems?.raw, ...r.tests.filter(t => t.verdict !== 'Accepted').map(t => `Test ${t.index} beklenen: ${t.expected ?? '(gizli)'}\nTest ${t.index} gelen: ${t.actual ?? '(gizli)'}`)].filter(Boolean).join('\n'))
    if (second[q.id]) { const s = await check(await revive(), { ...q, ban: undefined, use: undefined, type: 'script' }, second[q.id], false); if (s.verdict !== 'Accepted') add('soru', q.id, 'ikinci yol başka bir sonuç veriyor', [s.explain, s.problems?.raw].filter(Boolean).join('\n')) }
    if ((await check(await revive(), q, q.code, false)).verdict === 'Accepted') add('soru', q.id, 'başlangıç kodu geçiyor')
    for (const [n, w] of (input.checks.wrong[q.id] ?? []).entries()) if ((await check(await revive(), q, w, false)).verdict === 'Accepted') add('soru', q.id, `${n + 1}. yanlış çözüm geçiyor`, w)
  })
  for (const q of all.filter(q => isAnswerType(q.type))) {
    const proofs = q.type === 'output' ? [{ code: q.code, out: String(q.answer) }, ...(input.checks.proof[q.id] ?? [])] : input.checks.proof[q.id] ?? []
    task('cevap', q.id, async () => { for (const p of proofs) await compare('cevap', q.id, p) })
  }
  for (const b of blocks) task('anlatım', b.id, () => compare('anlatım', b.id, { code: b.code, ...(b.out === null ? {} : { out: b.out }), error: b.error }, b.files))
  async function compare(area: 'cevap' | 'anlatım', id: string, p: Proof, more?: Record<string, string>): Promise<void> {
    const r = await run(await revive(), null, p.code, more, false), failed = r.problems?.raw ?? r.reason
    if (!!failed !== !!p.error) add(area, id, p.error ? 'hata bekleniyordu, kod çalıştı' : 'kod hata verdi', `${p.code}\n${failed}`)
    else if (p.out !== undefined && squeeze(r.out) !== squeeze(p.out)) add(area, id, 'çıktı farklı', `Kod:\n${p.code}\nYazan:\n${p.out}\nGerçek:\n${r.out}`)
  }
  for (const [name, code, want] of PROBES) task('hata iletisi', name, async () => {
    const r = await run(await revive(), null, code), d = r.problems?.diagnostics[0], ok = !!d && !!d.tr && want.test(d.tr)
    probes.push({ name, message: r.problems?.raw ?? '(hata çıkmadı)', tr: d ? `${d.line}. satır: ${d.tr ?? '(çeviri yok)'}` : null, ok })
    if (!ok) add('hata iletisi', name, d ? 'beklenen açıklama çıkmadı' : 'hata çıkmadı', `${code}\nİleti: ${r.problems?.raw ?? ''}\nAçıklama: ${d?.tr ?? 'yok'}\n${translate(r.problems?.raw ?? '') ?? ''}`)
  })
  task('motor', 'çıktı', async () => {
    const r = await run(await revive(), null, "disp('önce')\nx = olmayan;")
    if (!r.out.includes('önce') || !r.problems) add('motor', 'çıktı', 'hatadan önceki çıktı kayıp', JSON.stringify(r))
  })
  task('motor', 'sıfırlama', async () => {
    await run(await revive(), null, "kalan = 5; format long; rand(1, 3); figure; global g; g = 3; cd('..'); addpath(pwd);")
    const a = await run(await revive(), null, 'disp(pi); r = rand(1); w = who; n = numel(findall(0, \'Type\', \'figure\'));'), b = await run(await revive(), null, 'r = rand(1);')
    const v = (l: typeof a, n: string): string | undefined => l.vars.find(x => x.name === n)?.value
    if (squeeze(a.out) !== '3.1416' || v(a, 'n') !== '0' || v(a, 'r') !== v(b, 'r') || a.vars.some(x => x.name === 'kalan' || x.name === 'g')) add('motor', 'sıfırlama', 'önceki çalıştırmadan bir şey kalmış', JSON.stringify([a, b]))
  })
  task('motor', 'clear all', async () => {
    const r = await run(await revive(), null, 'clear all\nclose all\nclc\nx = 4;')
    if (r.problems || r.reason || r.vars.map(v => v.name).join() !== 'x') add('motor', 'clear all', 'clear all sonrası çalışmadı', JSON.stringify(r))
  })
  task('motor', 'sonsuz döngü', async () => {
    const r = await run(await revive(), null, 'k = 0;\nwhile true\n    k = k + 1;\nend')
    if (!r.reason) add('motor', 'sonsuz döngü', 'döngü durdurulmadı')
    const t0 = performance.now(), again = await run(await revive(), null, 'x = 1;')
    restarts.push(Math.round(performance.now() - t0))
    if (again.vars[0]?.value !== '1') add('motor', 'sonsuz döngü', 'yeniden başlayınca çalışmadı', JSON.stringify(again))
  })
  task('motor', 'quit', async () => {
    const r = await run(await revive(), null, 'quit'), again = await run(await revive(), null, 'x = 1;')
    if (!r.reason || again.vars[0]?.value !== '1') add('motor', 'quit', 'quit sonrası çalışmadı', JSON.stringify([r, again]))
  })
  task('motor', 'grafik resmi', async () => {
    const r = await run(await revive(), null, "plot(1:3, [2 4 3]); title('deneme');")
    if (!r.image) add('motor', 'grafik resmi', 'grafiğin resmi alınamadı', r.tr ?? r.problems?.raw ?? r.reason)
  })

  for (const [i, t] of tasks.entries()) { await t(); onProgress({ done: i + 1, total: tasks.length, failed: findings.length }) }
  return { findings, probes, counts, times, restarts }
}

export function report(r: SelfTestResult, engine: EngineInfo, version: string, appVersion: string): string {
  const mean = r.times.length ? Math.round(r.times.reduce((a, b) => a + b, 0) / r.times.length) : 0, line = '-'.repeat(70)
  return [
    `Wait4usLab ${appVersion}, motor sınaması`,
    `Motor: ${engine.name} (${version})`, `Yol: ${engine.path}`, `Sistem: ${process.platform} ${process.arch}`, `Tarih: ${new Date().toISOString()}`, '',
    `Sınanan: ${Object.entries(r.counts).map(([k, n]) => `${n} ${k}`).join(', ')}`,
    `Motorun açılması: ${engine.startMs} ms. Bir sorunun denetimi: ortalama ${mean} ms, en uzun ${Math.max(0, ...r.times)} ms. Yeniden başlatma: ${r.restarts.join(', ') || '-'} ms.`, '',
    r.findings.length ? `UYUŞMAZLIKLAR: ${r.findings.length}` : 'Uyuşmazlık yok.',
    ...r.findings.flatMap((f, i) => [line, `${i + 1}. [${f.area}] ${f.id}: ${f.what}`, ...(f.detail ? [f.detail] : [])]),
    '', line, 'Hata iletileri (motorun kendi sözleri ve uygulamanın açıklaması)',
    ...r.probes.flatMap(p => [line, `${p.ok ? 'tamam' : 'BAK'}  ${p.name}`, p.message, `=> ${p.tr ?? '-'}`]), ''
  ].join('\n')
}

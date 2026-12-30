import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { parseParts } from '@shared/lessons'
import { usedNames } from '@shared/lexer'
import { FUNCTIONS } from '@shared/functions'
import { normalize, valueText } from '@shared/compare'
import { parsePack } from '@shared/schema'
import { isAnswerType, QUESTION_TYPES, type Question, type Topic, type Value } from '@shared/types'
import { run } from '../../src/judge/check'
import { examples, report, selfTest, type Checks, type LessonText, type SelfTestResult } from '../../src/judge/selftest'
import { INDEPENDENT, INDEPENDENT_OUT } from './independent'
import { TestEngine } from './engine'

const load = (f: string): Question[] => { const r = parsePack(readFileSync(f, 'utf8')); if ('error' in r) throw new Error(f + ': ' + r.error); return r.pack.topics.flatMap(t => t.questions) }
const files = readdirSync('packs').filter(f => f.endsWith('.json') && f !== 'curriculum.json')
const curriculum = JSON.parse(readFileSync('packs/curriculum.json', 'utf8')).topics as { id: string; tr: string; course: string }[]
const order = (id: string): number => curriculum.findIndex(t => t.id === id)
const topics = files.flatMap(f => JSON.parse(readFileSync('packs/' + f, 'utf8')).topics as Topic[]).sort((a, b) => order(a.id) - order(b.id))
const loaded = new Map(files.flatMap(f => load('packs/' + f)).map(q => [q.id, q]))
const all = topics.flatMap(t => t.questions.map(q => loaded.get(q.id)!)), samples = load('docs/ornek-paket.json'), every = [...all, ...samples]
const checks = JSON.parse(readFileSync('packs/checks/checks.json', 'utf8')) as Checks
const read = (f: string): string => (existsSync(f) ? readFileSync(f, 'utf8') : '')
const lessons: LessonText[] = curriculum.map(t => ({ id: t.id, title: t.tr, body: read(`packs/lessons/${t.id}.md`), parts: parseParts(read(`packs/lessons/parts/${t.id}.md`)) }))
const engine = new TestEngine()
afterAll(() => engine.close())

describe('content', () => {
  it('ids and titles are unique, the template shows every type', () => {
    expect(new Set(every.map(x => x.id)).size).toBe(every.length)
    expect(new Set(every.map(x => x.title)).size).toBe(every.length)
    expect(new Set(samples.map(x => x.type))).toEqual(new Set(Object.keys(QUESTION_TYPES)))
  })
  it('500 questions, about 300 of them on the main path', () => {
    expect(all.length).toBe(500); expect(all.filter(q => !q.extra).length).toBe(304)
    for (const f of files) for (const t of JSON.parse(readFileSync('packs/' + f, 'utf8')).topics) expect(curriculum[order(t.id)].course + '.json').toBe(f)
  })
  it('every topic has a lesson and path questions, extra practice comes after them', () => {
    expect(topics.map(t => t.id)).toEqual(curriculum.map(t => t.id))
    for (const l of lessons) { expect(l.body.length, l.id).toBeGreaterThan(400); expect(l.parts.length, l.id).toBeGreaterThanOrEqual(5); for (const p of l.parts) expect(p.body.length, `${l.id}: ${p.title}`).toBeGreaterThan(300) }
    for (const t of topics) { const order = t.questions.map(q => !!q.extra); expect(order[0]).toBe(false); expect(order).toEqual([...order].sort((a, b) => +a - +b)) }
  })
  it('every subtopic belongs to exactly one lesson part', () => {
    for (const t of topics) expect(lessons.find(l => l.id === t.id)!.parts.flatMap(p => p.covers).sort(), t.id).toEqual([...new Set(t.questions.map(q => q.subtopic!))].sort())
  })
  it('code questions have a typical mistake, answer questions have a proof', () => {
    for (const q of all) if (isAnswerType(q.type)) expect(q.type === 'output' || !!checks.proof[q.id]?.length, q.id).toBe(true); else expect(checks.wrong[q.id]?.length ?? 0, q.id).toBeGreaterThan(0)
    for (const id of [...Object.keys(checks.wrong), ...Object.keys(checks.proof)]) expect(all.some(q => q.id === id), id).toBe(true)
  })
  it('a solution only uses what the lessons up to its topic explain', () => {
    let text = ''
    for (const t of topics) {
      const l = lessons.find(l => l.id === t.id)!
      text += [l.body, ...l.parts.map(p => p.body)].join('\n')
      for (const q of t.questions) {
        const own = new Set([...(q.tests ?? []).flatMap(x => [...usedNames(x.setup ?? ''), ...Object.keys(x.vars ?? {})])]), known = new Set(FUNCTIONS.map(f => f.name))
        for (const n of usedNames((q.solution ?? '') + '\n' + q.code)) if (known.has(n) && !own.has(n)) expect(new RegExp(`\\b${n}\\b`).test(text), `${q.id}: ${n}`).toBe(true)
      }
    }
  })
  it('every function in a lesson is called by the code below it', () => {
    const ex = examples(lessons)
    for (const l of lessons) for (const p of [{ title: 'genel', body: l.body }, ...l.parts]) for (const m of p.body.matchAll(/^```matlab\nfunction\b(?:[^=(\n]*=)?\s*(\w+)/gm)) expect(ex.some(e => e.id.startsWith(`${l.id}, ${p.title},`) && e.files[m[1] + '.m'] && usedNames(e.code).has(m[1])), `${l.id}, ${p.title}: ${m[1]}`).toBe(true)
  })
  it('examples repeat visible tests', () => {
    for (const q of all) for (const e of q.examples ?? []) expect(q.tests!.some(t => !t.hidden && (t.setup ?? t.call ?? '') === e.in && (t.out === undefined || t.out === e.out)), q.id).toBe(true)
  })
  it('no features that one of the two engines lacks', () => {
    const code = [...every.flatMap(q => [q.code, q.solution ?? '', ...(q.tests ?? []).flatMap(t => [t.setup ?? '', t.call ?? '', ...Object.values(t.vars ?? {})])]), ...examples(lessons).flatMap(e => [e.code, ...Object.values(e.files)])]
    for (const c of code) {
      const n = usedNames(c)
      for (const bad of ['string', 'table', 'datetime', 'contains', 'tf', 'arguments', 'histogram', 'printf', 'endif', 'endfunction', 'strings', 'exportgraphics']) expect(n.has(bad), bad + '\n' + c).toBe(false)
      expect(/(^|[^%'].*)"/m.test(c) && !/%.*"/.test(c), c).toBe(false)
    }
  })
})

describe('on the engine', () => {
  let r: SelfTestResult
  beforeAll(async () => {
    r = await selfTest({ questions: all, samples, checks, lessons, appVersion: 'test' }, () => engine.get())
    if (process.env.W4U_REPORT) { const e = await engine.get(); console.log(report(r, { found: true, kind: e.choice.kind, name: e.choice.name, path: e.choice.path, startMs: e.startMs, graphics: true, all: [] }, e.version, 'test')) }
  }, 600_000)
  it('solutions pass, starter code and mistakes do not, lessons print what they say, errors are explained', () => {
    expect(r.findings).toEqual([]); expect(r.counts.soru).toBe(every.filter(q => !isAnswerType(q.type)).length)
  })
  // one typical mistake (Newton's method without a limit) never ends either
  it('the engine was only restarted after the endless loops and after quit', () => { expect(engine.starts).toBe(4) })
  it('the lessons show the output exactly as Octave writes it', async () => {
    if ((await engine.get()).choice.kind !== 'octave') return
    for (const e of examples(lessons)) { const x = await run(await engine.get(), null, e.code, e.files); if (e.out !== null) expect(normalize(x.out), e.id).toBe(normalize(e.out)); else if (!e.error) expect(normalize(x.out), e.id).toBe('') }
  }, 120_000)
  it('the functions offered while typing exist', async () => {
    const x = await run(await engine.get(), null, `f = {${FUNCTIONS.map(f => `'${f.name}'`).join(', ')}};\nfor k = 1:numel(f)\n    if ~exist(f{k})\n        disp(f{k})\n    end\nend\n`)
    expect(x.out.trim()).toBe('')
  })

  const given = async (setup: string): Promise<Record<string, number | number[]>> => {
    const a = (await (await engine.get()).run({ op: 'run', files: {}, steps: [{ setup, script: '' }], limitMs: 5000 })).answers[0]
    return Object.fromEntries(Object.entries(a.vars).map(([k, v]) => [k, v!.v!.length === 1 ? v!.v![0] : v!.v!]))
  }
  it('calculations agree with a second, independent way', async () => {
    // a question has either a calculation in independent.ts or a second solution on another way, which the self test above ran on every test
    const numeric = all.filter(q => q.tests?.some(t => t.vars) && q.tests.every(t => !t.out)).map(q => q.id)
    // the others only store given numbers or repair a typo, there is nothing to calculate
    expect(numeric.filter(id => !INDEPENDENT[id] && !checks.second?.[id]).sort()).toEqual(['cok-unutulan-hold', 'deg-ilk', 'deg-kimlik', 'deg-rakamla-baslayan', 'hat-try', 'hat-yazim', 'ind-artim', 'ind-duzelt', 'kos-tek-esit', 'vek-olustur', 'vek-sutun', 'vek-virgul'])
    for (const [id, f] of Object.entries(INDEPENDENT)) for (const t of all.find(q => q.id === id)!.tests!) {
      const second = f(await given(t.setup ?? '')), want = (await (await engine.get()).run({ op: 'check', files: { 'main.m': '' }, steps: [{ setup: t.setup, script: 'main', vars: t.vars }], limitMs: 5000 })).answers[0].want
      expect(Object.keys(second).sort()).toEqual(Object.keys(want).sort())
      for (const [name, x] of Object.entries(second)) {
        const a = Array.isArray(x) ? x : [x], b = want[name].v as number[]
        expect(b.length, `${id} ${name}`).toBe(a.length)
        a.forEach((y, i) => expect(Math.abs(y - b[i]), `${id} ${name} ${t.setup}: ${y} / ${b[i]}`).toBeLessThanOrEqual(Math.max(1e-9, 1e-8 * Math.abs(y))))
      }
    }
    for (const [id, f] of Object.entries(INDEPENDENT_OUT)) for (const t of all.find(q => q.id === id)!.tests!) expect(f(await given(t.setup ?? '')), id).toBe(t.out)
  }, 120_000)
  it('the example tables show the values of the tests', async () => {
    for (const q of all) for (const e of q.examples ?? []) {
      const t = q.tests!.find(t => !t.hidden && (t.setup ?? t.call ?? '') === e.in)!
      if (!t.vars) continue
      const want = (await (await engine.get()).run({ op: 'check', files: { 'main.m': '' }, steps: [{ setup: t.call ? undefined : t.setup, script: 'main', vars: t.vars }], limitMs: 5000 })).answers[0].want as Record<string, Value>
      for (const line of e.out.split('\n')) { const at = line.indexOf(' = '), name = line.slice(0, at), text = line.slice(at + 3); expect(valueText(want[name]), q.id).toBe(text) }
    }
  }, 120_000)
})

import { compareFigure, compareValue, DEFAULT_TOLERANCE, explainMismatch, sameOutput, valueText, type Axes } from '@shared/compare'
import { isSyntaxError, toDiagnostic } from '@shared/diagnostics'
import { assignedNames, conditionProblem, usedNames } from '@shared/lexer'
import { type CheckResult, type FigureSpec, type Problems, type Question, type RunResult, type TestCase, type TestResult, type Value, type Variable, type Verdict } from '@shared/types'
import type { Answer, Engine, Job, Step } from './engine'

export const TEST_MS = 5000, RUN_MS = 10_000
/** The first figure of a session loads the graphics system, which can take many seconds in MATLAB. */
const DRAW_MS = 40_000
const DRAWING = ['plot', 'figure', 'surf', 'mesh', 'bar', 'stem', 'contour', 'subplot', 'axes', 'histogram', 'hist', 'scatter', 'plot3', 'semilogx', 'semilogy', 'loglog', 'area', 'pie', 'fplot', 'errorbar', 'quiver', 'stairs', 'polarplot', 'polar']

const clip = (s: string, n = 4000): string => (s.length > n ? s.slice(0, n) + '\n… (kısaltıldı)' : s)
/** Names after which only "clear all" brings the engine back to its first state. */
const DEEP = ['function', 'eval', 'evalin', 'assignin', 'addpath', 'rmpath', 'path', 'cd', 'run', 'source', 'pkg', 'autoload', 'mlock', 'classdef', 'dbstop']
const deep = (code: string, q: Question | null): boolean => { const n = usedNames(code); return DEEP.some(d => n.has(d) && !(d === 'function' && q?.func)) }
const fileOf = (q: Question | null): string => (q?.func ?? 'main')
const files = (q: Question | null, code: string): Record<string, string> => ({ [fileOf(q) + '.m']: code })
const draws = (code: string): boolean => { const n = usedNames(code); return DRAWING.some(d => n.has(d)) }
export const givenNames = (setup = ''): string[] => assignedNames(setup)

/** The figure's expected data travels with the variables, under names that no user code has. */
const figureItems = (f?: FigureSpec): NonNullable<FigureSpec['items']> => (f?.panels ? f.panels.flatMap(p => p.items ?? []) : f?.items ?? [])
const figureVars = (f?: FigureSpec): Record<string, string> => Object.fromEntries(figureItems(f).flatMap((i, n) => (['x', 'y', 'z'] as const).filter(d => i[d]).map(d => [`w4uFig${n}${d}`, i[d]!])))
const step = (q: Question | null, t: TestCase): Step => ({ setup: t.setup, script: q?.func ? '' : 'main', call: t.call, vars: { ...t.vars, ...figureVars(t.figure) }, figure: !!t.figure })

const problems = (a: Answer, code: string, q: Question | null, setup?: string): Problems | null =>
  a.err ? { diagnostics: [toDiagnostic(a.err, code, fileOf(q), givenNames(setup))], raw: a.err.message } : null

/** Code that Octave would run although MATLAB refuses it. */
function refused(e: Engine, code: string): Problems | null {
  const p = e.choice.kind === 'octave' ? conditionProblem(code) : null
  return p && { diagnostics: [{ ...p, message: "Incorrect use of '=' operator." }], raw: "Octave bu satırı kabul eder, MATLAB etmez: Incorrect use of '=' operator." }
}

/** Rules about the way of solving, checked before anything runs. */
export function ruleProblem(q: Question, code: string): string | null {
  const names = usedNames(code), ban = [...(q.ban ?? []), ...(q.type === 'vectorize' ? ['for', 'while'] : [])].find(n => names.has(n))
  if (ban) return q.type === 'vectorize' && (ban === 'for' || ban === 'while') ? 'Kodda hâlâ döngü var. Bu soruda aynı işi döngüsüz yapman gerekiyor.' : `Bu soruda ${ban} kullanılmadan çözüm isteniyor.`
  const need = q.use?.find(n => !names.has(n))
  return need ? `Bu soruda ${need} kullanman isteniyor, kodunda ${need} yok.` : null
}

const TIME_UP = (code: string, ms: number): string => {
  const n = usedNames(code)
  if (['input', 'pause', 'keyboard'].some(x => n.has(x))) return 'Kod bir tuşa basılmasını ya da değer girilmesini bekliyor olabilir. Burada input, pause ve keyboard kullanılamaz.'
  return `Kod ${ms / 1000} saniyede bitmedi. ${n.has('while') ? 'while koşulu hiç yanlış olmuyor olabilir.' : 'Çok uzun süren bir döngü olabilir.'}`
}
const CLOSED = (code: string, said?: string): string => {
  const n = usedNames(code)
  return n.has('quit') || n.has('exit') ? 'Koddaki quit ya da exit motoru kapattı. Betiği bitirmek için bir şey yazmana gerek yok.' : 'Motor kendiliğinden kapandı ve yeniden başlatılıyor.' + (said ? '\n' + said : '')
}

export function judgeTest(q: Question, t: TestCase, a: Answer, code: string): { verdict: Verdict; why?: string } {
  if (a.err) { const d = toDiagnostic(a.err, code, fileOf(q), givenNames(t.setup)); return { verdict: isSyntaxError(a.err) ? 'Syntax Error' : 'Runtime Error', why: (d.line ? d.line + '. satır: ' : '') + (d.tr ?? d.message) } }
  const tol = { ...DEFAULT_TOLERANCE, ...q.tolerance }
  for (const name of Object.keys(t.vars ?? {})) {
    let r = compareValue(name, a.vars[name], a.want[name], tol, !t.hidden)
    if (!a.vars[name]) { const near = assignedNames(code).find(n => n.toLowerCase() === name.toLowerCase()); if (near) r = { ok: false, why: `${name} adında bir değişken yok, ama ${near} var. Büyük ve küçük harf ayrı sayılır.` } }
    if (!r.ok) return { verdict: 'Wrong Answer', why: r.why }
  }
  if (t.out !== undefined && !sameOutput(a.out, t.out)) return { verdict: 'Wrong Answer', why: explainMismatch(a.out, t.out) ?? undefined }
  if (t.figure) {
    const data = figureItems(t.figure).map((_, n) => ({ x: a.want[`w4uFig${n}x`], y: a.want[`w4uFig${n}y`], z: a.want[`w4uFig${n}z`] }))
    const r = compareFigure(a.figs as Axes[] | undefined, t.figure, data, tol)
    if (!r.ok) return { verdict: 'Wrong Answer', why: r.why }
  }
  return { verdict: 'Accepted' }
}

const shown = (t: TestCase, from: Record<string, Value | null>, out: string): string => [
  ...Object.keys(t.vars ?? {}).map(n => `${n} = ${valueText(from[n] ?? null)}`), ...(t.out !== undefined ? [clip(out)] : [])
].join('\n')

/** The self test needs no picture of the figure, only its data. */
export async function check(e: Engine, q: Question, code: string, picture = true): Promise<CheckResult> {
  const tests = q.tests ?? [], limitMs = (q.limits?.timeMs ?? TEST_MS) + (q.type === 'plot' || draws(code) ? DRAW_MS : 0)
  const base = { total: tests.length, passed: 0, tests: [] as TestResult[], timeMs: 0, problems: null as Problems | null }
  const no = refused(e, code)
  if (no) return { ...base, problems: no, verdict: 'Syntax Error', explain: `${no.diagnostics[0].line}. satır: ${no.diagnostics[0].tr}` }
  const job: Job = { op: 'check', files: files(q, code), steps: tests.map(t => step(q, t)), limitMs, image: picture && tests.some(t => t.figure), full: deep(code, q) }
  const r = await e.run(job)
  let verdict: Verdict = 'Accepted', explain: string | undefined
  for (const [i, t] of tests.entries()) {
    const a = r.answers[i]
    if (!a && i > r.answers.length) break // nothing ran after the step that had to be stopped
    let v: Verdict, why: string | undefined, ms = 0
    if (!a) { v = r.stopped === 'time' ? 'Time Limit Exceeded' : 'Runtime Error'; why = r.stopped === 'time' ? TIME_UP(code, limitMs) : r.stopped === 'user' ? 'Durduruldu.' : CLOSED(code, r.said); ms = r.stopped === 'time' ? limitMs : 0 }
    else { const j = judgeTest(q, t, a, code); v = j.verdict; why = j.why; ms = a.ms; base.problems ??= problems(a, code, q, t.setup) }
    if (v === 'Syntax Error') return { ...base, verdict: v, explain: why }
    if (t.note && v === 'Wrong Answer') why = [t.note, why].filter(Boolean).join(' ')
    base.tests.push({
      index: i + 1, hidden: !!t.hidden, verdict: v, timeMs: Math.round(ms), explain: why,
      ...(t.hidden ? {} : { input: [t.setup, t.call].filter(Boolean).join('\n'), expected: a ? shown(t, a.want, t.out ?? '') : '', actual: a ? shown(t, a.vars, a.out) : '' })
    })
    base.timeMs = Math.max(base.timeMs, Math.round(ms))
    if (v === 'Accepted') { base.passed++; continue }
    if (verdict === 'Accepted') { verdict = v; explain = why }
  }
  if (verdict === 'Accepted') {
    // the values are right, so only the way of solving is left to look at
    const rule = ruleProblem(q, code)
    if (rule) return { ...base, passed: 0, tests: base.tests.map(t => ({ ...t, verdict: 'Wrong Answer', explain: rule })), verdict: 'Wrong Answer', explain: rule, image: r.imageFile }
  }
  return { ...base, verdict, explain, image: r.imageFile }
}

/** The variables for the table, without the ones that only exist because of a function call. */
const table = (vars: Record<string, Value | null>): Variable[] => Object.entries(vars).filter((x): x is [string, Value] => !!x[1]).map(([name, v]) => ({
  name, size: v.s.join('x'), type: v.c + (v.i ? ' (karmaşık)' : ''), value: valueText(v, 5, 90)
}))

/** `more` are function files that the code calls. */
export async function run(e: Engine, q: Question | null, code: string, more?: Record<string, string>, picture = true): Promise<RunResult> {
  const no = refused(e, code)
  if (no) return { out: '', problems: no, vars: [], timeMs: 0, reason: '', tr: null }
  const first = q?.tests?.find(t => !t.hidden), limitMs = RUN_MS + (q?.type === 'plot' || draws(code) ? DRAW_MS : 0)
  // the run button shows the result of a function call, so its semicolon goes away
  const call = first?.call?.replace(/;\s*$/, '')
  const r = await e.run({ op: 'run', files: { ...more, ...files(q, code) }, steps: [{ setup: first?.setup, script: q?.func ? '' : 'main', call, figure: picture }], limitMs, image: picture, full: !!Object.keys(more ?? {}).length || deep(code, q) })
  const a = r.answers[0]
  if (!a) return { out: '', problems: null, vars: [], timeMs: Math.round(r.stopped === 'time' ? limitMs : 0), reason: r.stopped === 'time' ? `${limitMs / 1000} saniyede bitmediği için durduruldu` : r.stopped === 'user' ? 'durduruldu' : 'yarıda kaldı', tr: r.stopped === 'time' ? TIME_UP(code, limitMs) : r.stopped === 'quit' ? CLOSED(code, r.said) : null }
  return { out: a.out + (a.long ? '\n… (çıktı çok uzun, gerisi kesildi)' : ''), problems: problems(a, code, q, first?.setup), vars: table(a.vars), image: r.imageFile, timeMs: Math.round(a.ms), reason: '', tr: a.imageError ? 'Grafik çizildi ama resmi alınamadı: ' + a.imageError.split('\n')[0] : null }
}

import { z } from 'zod'
import { tr } from 'zod/locales'
import { QUESTION_TYPES, TARGET_URL, type Pack, type QuestionType } from './types'

z.config(tr())

const id = z.string().regex(/^[a-z0-9][a-z0-9-]*$/, 'id yalnızca küçük harf, rakam ve - içerebilir')
const name = z.string().regex(/^[A-Za-z]\w*$/, 'geçerli bir MATLAB adı olmalı')
const text = z.string().min(1)

const axes = {
  title: z.string().optional(), xlabel: z.string().optional(), ylabel: z.string().optional(), zlabel: z.string().optional(), grid: z.boolean().optional(),
  legend: z.array(text).optional(), xlim: z.array(z.number()).length(2).optional(), ylim: z.array(z.number()).length(2).optional(), xscale: z.enum(['log', 'linear']).optional(), yscale: z.enum(['log', 'linear']).optional(),
  items: z.array(z.strictObject({ type: text.optional(), x: text.optional(), y: text.optional(), z: text.optional(), style: text.optional(), marker: text.optional(), color: z.enum(['r', 'g', 'b', 'k']).optional(), width: z.number().optional() })).optional()
}
const figure = z.strictObject({ ...axes, panels: z.array(z.strictObject(axes)).min(1).optional() })
const test = z.strictObject({ setup: text.optional(), call: text.optional(), vars: z.record(name, text).optional(), out: z.string().optional(), figure: figure.optional(), hidden: z.boolean().optional(), note: z.string().optional() })

const question = z.strictObject({
  id, title: text, body: text, why: text, code: z.string(),
  type: z.enum(Object.keys(QUESTION_TYPES) as [QuestionType, ...QuestionType[]]),
  subtopic: text.optional(), solution: text.optional(), difficulty: z.enum(['Kolay', 'Orta', 'Zor']),
  input: z.string().optional(), output: z.string().optional(), constraints: z.array(text).optional(),
  examples: z.array(z.strictObject({ in: z.string(), out: z.string() })).optional(),
  hints: z.array(text).min(1),
  cursor: z.strictObject({ line: z.number().int().min(1), column: z.number().int().min(1) }).optional(),
  options: z.array(text).min(2).optional(), answer: z.union([z.number().int().min(0), z.string()]).optional(),
  tests: z.array(test).optional(), func: name.optional(), ban: z.array(name).optional(), use: z.array(name).optional(),
  tolerance: z.strictObject({ rel: z.number().min(0).optional(), abs: z.number().min(0).optional() }).optional(),
  limits: z.strictObject({ timeMs: z.number().int().min(100).max(60000).optional() }).optional(),
  minutes: z.number().positive().optional(), extra: z.boolean().optional(),
  targets: z.array(z.strictObject({ site: z.literal('MATLAB Cody'), name: text, level: text, url: z.string().regex(TARGET_URL, 'url bir MATLAB Cody sorusunu göstermeli') })).optional()
}).superRefine((q, c) => {
  const need = (ok: boolean, message: string): void => { if (!ok) c.addIssue({ code: 'custom', message: `${q.id}: ${message}` }) }
  if (q.options) need(typeof q.answer === 'number' && q.answer < q.options.length, 'answer, options içindeki bir sıra numarası olmalı (0’dan başlar)')
  if (q.type === 'mcq') need(!!q.options, 'çoktan seçmeli soruda options gerekir')
  else if (q.type === 'truefalse') need(q.answer === 0 || q.answer === 1, 'doğru yanlış sorusunda answer 0 (doğru) ya da 1 (yanlış) olmalı')
  else if (q.type === 'output') need(typeof q.answer === 'string', 'çıktı tahmininde answer bir metin olmalı')
  else if (q.type === 'read') need(q.answer !== undefined, 'kod okuma sorusunda answer gerekir')
  else {
    need(!!q.tests?.length, 'kod sorusunda en az bir test gerekir')
    for (const t of q.tests ?? []) need(!!t.vars || t.out !== undefined || !!t.figure, 'her testte vars, out ya da figure gerekir')
  }
  if (q.func) need(!!q.tests?.every(t => t.call), 'func yazılan soruda her testte call gerekir')
  if (q.type === 'function') need(!!q.func, 'fonksiyon sorusunda func (fonksiyonun adı) gerekir')
  if (q.type === 'plot') need(!!q.tests?.some(t => t.figure), 'grafik sorusunda figure gerekir')
  if (q.type === 'timed') need(!!q.minutes, 'süreli soruda minutes gerekir')
})

const pack = z.strictObject({ id, title: text, topics: z.array(z.strictObject({ id, questions: z.array(question) })).min(1) })

/** For the packs that ship with the app. The tests check them against the schema, so checking them again at every start would only cost time. */
export function trustedPack(json: string): Pack {
  const p = JSON.parse(json) as Pack
  for (const t of p.topics) for (const q of t.questions) if (q.type === 'truefalse') q.options = ['Doğru', 'Yanlış']
  return p
}
export function parsePack(json: string): { pack: Pack } | { error: string } {
  let data: unknown
  try { data = JSON.parse(json) } catch (e) { return { error: 'Dosya geçerli JSON değil: ' + (e as Error).message } }
  const r = pack.safeParse(data)
  if (r.success) {
    const p = r.data as Pack
    for (const t of p.topics) for (const q of t.questions) if (q.type === 'truefalse') q.options = ['Doğru', 'Yanlış']
    return { pack: p }
  }
  return { error: r.error.issues.slice(0, 4).map(i => (i.path.length ? i.path.join('.') + ': ' : '') + i.message).join('\n') }
}

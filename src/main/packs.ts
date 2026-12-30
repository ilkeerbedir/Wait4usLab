import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync } from 'node:fs'
import { basename, join } from 'node:path'
import { squeeze } from '@shared/compare'
import { parseParts } from '@shared/lessons'
import { parsePack, trustedPack } from '@shared/schema'
import { isAnswerType, type Course, type CurriculumTopic, type Lesson, type Limits, type Pack, type PublicQuestion, type Question } from '@shared/types'

const LIMITS: Limits = { timeMs: 5000 }

/** Reads the packs that ship with the app and the ones the user added. */
export class Packs {
  courses: Course[]
  curriculum: CurriculumTopic[]
  lessons: Lesson[]
  packs: (Pack & { builtin: boolean; file: string })[] = []
  errors: string[] = []
  private list: PublicQuestion[] | null = null
  private index = new Map<string, { q: Question; topicId: string; packId: string }>()

  constructor(private builtinDir: string, private userDir: string) {
    const c = JSON.parse(readFileSync(join(builtinDir, 'curriculum.json'), 'utf8')) as { courses: Course[]; topics: CurriculumTopic[] }
    this.courses = c.courses; this.curriculum = c.topics
    const dir = join(builtinDir, 'lessons')
    const read = (f: string): string => existsSync(f) ? readFileSync(f, 'utf8').replace(/\r/g, '') : ''
    this.lessons = this.curriculum.filter(t => existsSync(join(dir, t.id + '.md'))).map(t => ({ id: t.id, title: t.tr, body: read(join(dir, t.id + '.md')), parts: parseParts(read(join(dir, 'parts', t.id + '.md'))) }))
    mkdirSync(userDir, { recursive: true })
    this.load()
  }

  load(): void {
    this.packs = []; this.errors = []; this.index.clear(); this.list = null
    for (const [dir, builtin] of [[this.builtinDir, true], [this.userDir, false]] as const) {
      for (const f of readdirSync(dir).filter(f => f.endsWith('.json') && f !== 'curriculum.json').sort()) {
        const json = readFileSync(join(dir, f), 'utf8'), r = builtin ? { pack: trustedPack(json) } : parsePack(json)
        const error = 'error' in r ? r.error : this.conflict(r.pack)
        if (error || !('pack' in r)) { this.errors.push(`${f}: ${error}`); continue }
        this.packs.push({ ...r.pack, builtin, file: join(dir, f) })
        for (const t of r.pack.topics) for (const q of t.questions) this.index.set(q.id, { q, topicId: t.id, packId: r.pack.id })
      }
    }
  }

  private conflict(p: Pack): string | null {
    if (this.packs.some(x => x.id === p.id)) return `"${p.id}" kimlikli paket zaten yüklü.`
    const seen = new Set<string>()
    for (const t of p.topics) {
      if (!this.curriculum.some(c => c.id === t.id)) return `"${t.id}" adlı konu müfredatta yok. Geçerli konu kimlikleri curriculum.json dosyasında.`
      for (const q of t.questions) {
        if (this.index.has(q.id) || seen.has(q.id)) return `"${q.id}" kimlikli soru birden fazla kez var.`
        seen.add(q.id)
      }
    }
    return null
  }

  add(file: string): string | null {
    let json: string
    try { json = readFileSync(file, 'utf8') } catch { return 'Dosya okunamadı.' }
    const r = parsePack(json)
    if ('error' in r) return r.error
    const c = this.conflict(r.pack)
    if (c) return c
    copyFileSync(file, join(this.userDir, r.pack.id + '.json'))
    this.load()
    return null
  }

  remove(id: string): void {
    const p = this.packs.find(x => x.id === id && !x.builtin)
    if (p) { rmSync(join(this.userDir, basename(p.file)), { force: true }); this.load() }
  }

  get(id: string): Question | null { return this.index.get(id)?.q ?? null }
  ids(): Set<string> { return new Set(this.index.keys()) }
  topicOf(id: string): string | null { return this.index.get(id)?.topicId ?? null }

  /** Answers, solutions, hints and hidden tests never reach the interface. */
  publicList(): PublicQuestion[] {
    if (this.list) return this.list
    const order = new Map(this.curriculum.map(c => [c.id, c.no]))
    return (this.list = [...this.index.values()].sort((a, b) => order.get(a.topicId)! - order.get(b.topicId)!).map(({ q, topicId, packId }) => {
      const { answer: _a, tests, why: _w, solution: _s, hints, ...rest } = q, first = tests?.find(t => !t.hidden)
      return { ...rest, topicId, packId, hintCount: hints.length, testCount: tests?.length ?? 0, hiddenCount: tests?.filter(t => t.hidden).length ?? 0, limits: { ...LIMITS, ...q.limits }, given: [first?.setup, q.func ? first?.call : ''].filter(Boolean).join(' ') }
    }))
  }

  checkAnswer(q: Question, answer: string): boolean {
    if (!isAnswerType(q.type)) return false
    if (q.options) return Number(answer) === q.answer
    // the number of spaces between columns depends on the engine, so only the values and their order count
    const n = (s: string): string => s.replace(/\r/g, '').split('\n').map(squeeze).filter(Boolean).join('\n')
    return n(answer) === n(String(q.answer))
  }
}

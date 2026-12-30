import { create } from 'zustand'
import { useShallow } from 'zustand/react/shallow'
import {
  contestWorkspace, isAnswerType, QUESTION_TYPES, VERDICTS,
  type Boot, type CheckResult, type Contest, type EngineChoice, type EngineInfo, type Problems, type PublicQuestion, type QuestionState, type Reveal, type Settings, type Variable
} from '@shared/types'
import { paint, shell } from './lib/shell'
import { took } from './lib/text'

const api = window.api
export type BottomTab = 'terminal' | 'vars' | 'figure' | 'tests' | 'errors'
export type View = 'work' | 'home' | 'curriculum' | 'lessons' | 'saved' | 'wrong' | 'notes' | 'stats' | 'contest' | 'settings' | 'setup'

export interface State extends Boot {
  view: View; qid: string; lesson: string; lessonPart: number; fromQuestion: boolean; leftTab: 'task' | 'notes'; bottomTab: BottomTab; bottomMax: boolean
  /** null while MATLAB or Octave is starting */
  engine: EngineInfo | null
  run: number | null
  checking: boolean
  /** Goes up after an import, so the editor reloads its drafts. */
  epoch: number
  /** Per question: last check, last errors, variables and figure of the last run, opened hints, explanation and answer in progress. */
  results: Record<string, CheckResult>
  problems: Record<string, Problems>
  vars: Record<string, Variable[]>
  images: Record<string, string>
  hints: Record<string, string[]>
  reveals: Record<string, Reveal>
  answers: Record<string, string>
  answerResult: Record<string, 'ok' | 'no'>
  deadline: Record<string, number>
  notice: string
}
export const useStore = create<State>(() => ({}) as State)
export const get = useStore.getState
const set = useStore.setState
/** Renders again only when one of the named parts changes. Reading the whole store would redraw the screen on every small update. */
export function useParts(...keys: (keyof State)[]): State { useStore(useShallow(s => keys.map(k => s[k]))); return get() }
/** Kept apart, because it changes with every key press and only the status bar needs it. */
export const useCursor = create<{ line: number; column: number }>(() => ({ line: 1, column: 1 }))

/** The Monaco component plugs itself in here. */
export const editor = {
  value: (): string => '', flush: async (): Promise<void> => {}, reset: (): void => {}, focus: (): void => {}, drop: (): void => {},
  goto: (_l: number, _c: number): void => {}, action: async (_id: string): Promise<void> => {}
}
export const formatCode = (): Promise<void> => editor.action('editor.action.formatDocument')

// --- selectors ---
interface Shelf { byId: Map<string, PublicQuestion>; topics: Map<string, { all: PublicQuestion[]; path: PublicQuestion[]; extra: PublicQuestion[] }>; path: PublicQuestion[] }
const shelves = new WeakMap<PublicQuestion[], Shelf>()
/** The question list sorted into topics, built once per list. */
function shelf(l: PublicQuestion[]): Shelf {
  let r = shelves.get(l)
  if (r) return r
  shelves.set(l, (r = { byId: new Map(), topics: new Map(), path: [] }))
  for (const q of l) {
    let t = r.topics.get(q.topicId)
    if (!t) r.topics.set(q.topicId, (t = { all: [], path: [], extra: [] }))
    r.byId.set(q.id, q); t.all.push(q); (q.extra ? t.extra : t.path).push(q)
    if (!q.extra) r.path.push(q)
  }
  return r
}
const NO_QUESTIONS: PublicQuestion[] = []
export const findQuestion = (s: State, id: string): PublicQuestion | undefined => shelf(s.questions).byId.get(id)
export const question = (s: State = get()): PublicQuestion => findQuestion(s, s.qid)!
export const topicQuestions = (s: State, topicId: string): PublicQuestion[] => shelf(s.questions).topics.get(topicId)?.all ?? NO_QUESTIONS
/** Path questions or extra practice of a topic. */
export const track = (s: State, topicId: string, extra: boolean): PublicQuestion[] => shelf(s.questions).topics.get(topicId)?.[extra ? 'extra' : 'path'] ?? NO_QUESTIONS
export const topicOf = (s: State, id: string) => s.curriculum.find(t => t.id === id)!
export const EMPTY: QuestionState = { solvedAt: null, firstTry: false, wrong: 0, hints: 0, bookmarked: false, due: null, answer: null, lastVerdict: null }
export const stateOf = (s: State, id: string): QuestionState => s.states[id] ?? EMPTY
export const solved = (s: State, id: string): boolean => !!stateOf(s, id).solvedAt
export const activeContest = (s: State = get()): Contest | null => s.contests.find(c => c.endedAt === null) ?? null
/** The running contest, if the question on screen belongs to it. */
export const contestOf = (s: State = get()): Contest | null => { const c = activeContest(s); return c?.entries.some(e => e.question === s.qid) ? c : null }
/** The questions the user is moving through: the contest, the path of the topic or its extra practice. */
export const currentList = (s: State = get()): PublicQuestion[] => { const c = contestOf(s); return c ? c.entries.map(e => findQuestion(s, e.question)!).filter(Boolean) : track(s, question(s).topicId, !!question(s).extra) }
export const isDone = (s: State, id: string): boolean => { const c = contestOf(s); return c ? c.entries.some(e => e.question === id && e.solvedAt !== null) : solved(s, id) }
export const workspaceOf = (s: State = get()): string => { const c = contestOf(s); return c ? contestWorkspace(c.id) : s.settings.workspace }
/** In answer questions the code stays locked until the answer is right, otherwise running it would give the answer away. */
export const locked = (s: State, q: PublicQuestion): boolean => isAnswerType(q.type) && !solved(s, q.id)
/** The file the code is saved in. A function has to live in a file with its own name. */
export const fileName = (q: PublicQuestion): string => (q.func ?? 'main') + '.m'

let noticeTimer = 0
export function notify(notice: string): void { set({ notice }); clearTimeout(noticeTimer); noticeTimer = window.setTimeout(() => set({ notice: '' }), 7000) }
const setState = (id: string, st: QuestionState): void => set(s => ({ states: { ...s.states, [id]: st } }))

export async function start(): Promise<void> {
  const [b, engine] = await Promise.all([api.boot(), api.engine()])
  const qid = b.questions.some(q => q.id === b.settings.lastQuestion) ? b.settings.lastQuestion : b.questions[0].id
  set({
    ...b, engine, qid, view: 'home', lesson: b.lessons[0]?.id ?? '', lessonPart: 0, fromQuestion: false, leftTab: 'task', bottomTab: 'terminal', bottomMax: false, run: null, checking: false, epoch: 0,
    results: {}, problems: {}, vars: {}, images: {}, hints: {}, reveals: {}, answers: {}, answerResult: {}, deadline: {}, notice: b.packErrors.length ? 'Yüklenemeyen soru paketi var: ' + b.packErrors[0] : ''
  })
  shell.host = { command, stop: stopRun }
  shell.term.options.fontSize = b.settings.terminalFontSize
  let greeted = ''
  const ready = (e: EngineInfo | null): void => {
    if (!e) return
    if (!e.found) { if (get().view === 'home') set({ view: 'setup' }); if (greeted !== '-') shell.print(paint('yellow', 'MATLAB ya da Octave bulunamadı. ') + 'Ayarlar sayfasındaki Motor bölümüne bak.'); greeted = '-'; return }
    if (get().view === 'setup') set({ view: 'home' })
    // the engine also starts again after an endless loop, that needs no greeting
    if (greeted !== e.name) shell.print(`${e.name} hazır.`)
    greeted = e.name
  }
  ready(engine)
  api.onEngine(e => { set({ engine: e }); ready(e) })
  void loadExtras(qid)

  let active = Date.now()
  for (const e of ['keydown', 'pointerdown', 'wheel'] as const) window.addEventListener(e, () => { active = Date.now() }, { capture: true, passive: true })
  window.setInterval(() => { if (document.hasFocus() && Date.now() - active < 120_000) void api.study(15, get().view === 'work' ? get().qid : null) }, 15_000)
}

async function loadExtras(id: string): Promise<void> {
  const [hints, r] = await Promise.all([api.hints(id), api.reveal(id)])
  const s = get(), patch: Partial<State> = {}
  if (hints.length !== (s.hints[id]?.length ?? 0)) patch.hints = { ...s.hints, [id]: hints }
  if (!r !== !s.reveals[id]) { patch.reveals = { ...s.reveals }; if (r) patch.reveals[id] = r; else delete patch.reveals[id] }
  if (patch.hints || patch.reveals) set(patch)
}

// --- moving around ---
export async function open(id: string): Promise<void> {
  if (get().run) stopRun()
  await editor.flush()
  // one update instead of several, so the screen is drawn once
  set(s => ({ qid: id, view: 'work', leftTab: 'task', bottomTab: s.bottomTab === 'vars' ? 'vars' : 'terminal', settings: { ...s.settings, lastQuestion: id } }))
  void api.setSettings({ lastQuestion: id }); void loadExtras(id)
}
export const go = (view: View): void => { void editor.flush(); set({ view, fromQuestion: false }) }
/** Part 0 is the overview of the topic, the parts after it explain its subtopics. */
export const openLesson = (id: string, part = 0, fromQuestion = false): void => { go('lessons'); set({ lesson: id, lessonPart: part, fromQuestion }) }
/** The number of the part that explains a question, 0 when there is none. */
export const partOf = (s: Pick<State, 'lessons'>, q: PublicQuestion): number => (s.lessons.find(l => l.id === q.topicId)?.parts.findIndex(p => p.covers.includes(q.subtopic ?? '')) ?? -1) + 1
/** The first unsolved question, extra practice only when the path is done. */
export const firstOpen = (s: State, list: PublicQuestion[]): string => { const left = list.filter(q => !solved(s, q.id)); return (left.find(q => !q.extra) ?? left[0] ?? list[0]).id }
/** The path runs through all topics. Extra practice stays in its topic and leads back to the path at both ends. */
export function neighbour(d: 1 | -1, s: State = get()): string | null {
  const near = (l: PublicQuestion[]): string | null => l[l.findIndex(q => q.id === s.qid) + d]?.id ?? null
  if (contestOf(s)) return near(currentList(s))
  const q = question(s), path = shelf(s.questions).path
  if (!q.extra) return near(path)
  const no = topicOf(s, q.topicId).no
  return near(currentList(s)) ?? (d < 0 ? track(s, q.topicId, false).at(-1) : path.find(x => topicOf(s, x.topicId).no > no))?.id ?? null
}
export const step = (d: 1 | -1): void => { const n = neighbour(d); if (n) void open(n) }
export async function updateSettings(p: Partial<Settings>): Promise<void> {
  set(s => ({ settings: { ...s.settings, ...p } }))
  if (p.terminalFontSize) { shell.term.options.fontSize = p.terminalFontSize; shell.fit() }
  await api.setSettings(p)
}
export const zoom = (d: 1 | -1): void => { const n = Math.min(28, Math.max(11, get().settings.fontSize + d)); void updateSettings({ fontSize: n }) }
export function applyBoot(b: Boot): void { set(s => ({ ...b, qid: shelf(b.questions).byId.has(s.qid) ? s.qid : b.questions[0].id })) }

// --- workspaces ---
export async function switchWorkspace(name: string): Promise<void> { await editor.flush(); await updateSettings({ workspace: name }) }
export async function addWorkspace(name: string): Promise<void> { const n = name.trim().slice(0, 24); if (!n) return; set({ workspaces: await api.addWorkspace(n) }); await switchWorkspace(n) }
export async function removeWorkspace(name: string): Promise<void> { if (get().settings.workspace === name) await switchWorkspace('main'); set({ workspaces: await api.removeWorkspace(name) }) }

// --- question actions ---
export async function toggleBookmark(id = get().qid): Promise<void> { setState(id, await api.bookmark(id)) }
export async function nextHint(): Promise<void> {
  const id = get().qid, have = get().hints[id] ?? [], r = await api.hint(id, have.length + 1)
  if (r.text) set(s => ({ hints: { ...s.hints, [id]: [...have, r.text!] } }))
  setState(id, r.state)
}
export function startTimer(q: PublicQuestion): void { set(s => ({ deadline: { ...s.deadline, [q.id]: Date.now() + q.minutes! * 60000 } })) }

// --- contests ---
export async function startContest(minutes: number, ids: string[]): Promise<void> {
  const contests = await api.startContest(minutes, ids), c = contests.find(c => c.endedAt === null)
  set({ contests })
  if (c) await open(c.entries[0].question)
}
export async function endContest(force: boolean): Promise<void> {
  await editor.flush()
  const contests = force ? await api.finishContest() : await api.contests()
  if (contests.some(c => c.endedAt === null)) { set({ contests }); return }
  set({ contests, view: 'contest' }); void loadExtras(get().qid)
}

// --- the engine ---
export async function chooseEngine(c: EngineChoice): Promise<void> { await updateSettings({ engine: c.kind, [c.kind === 'matlab' ? 'matlabPath' : 'octavePath']: c.path }); await api.detect() }

// --- running ---
let runSeq = 0
const showTerminal = (): void => { set({ bottomTab: 'terminal' }); if (!get().settings.bottomOpen) void updateSettings({ bottomOpen: true }) }
function engineReady(): boolean {
  const e = get().engine
  if (e?.found) return true
  showTerminal()
  if (e) { shell.print(paint('yellow', 'MATLAB ya da Octave bulunamadı. Ayarlar sayfasındaki Motor bölümüne bak.')); return false }
  shell.print(paint('dim', 'Motor hazırlanıyor, hazır olunca kodun çalışacak.')) // MATLAB can need half a minute
  return true
}
const setProblems = (id: string, p: Problems | null): void => set(s => { const problems = { ...s.problems }; if (p) problems[id] = p; else delete problems[id]; return { problems } })
export async function runCode(): Promise<void> {
  const s = get(), q = question(s)
  if (s.run || s.checking || locked(s, q) || !engineReady()) return
  const id = ++runSeq
  showTerminal(); set({ run: id })
  shell.echo('run'); shell.setMode('busy')
  if (s.settings.formatOnSave) await formatCode()
  await editor.flush()
  if (q.given) shell.print(paint('dim', (q.func ? 'Örnek çağrı: ' : 'Hazır değişkenler: ') + q.given))
  try {
    const r = await api.run(q.id, editor.value())
    set(x => ({ vars: { ...x.vars, [q.id]: r.vars }, images: { ...x.images, [q.id]: r.image ?? '' } }))
    setProblems(q.id, r.problems)
    shell.data(r.out)
    if (r.reason) shell.print(paint('red', 'Kod ' + r.reason))
    if (r.tr) shell.print(paint('yellow', r.tr))
    if (r.problems) showProblems(r.problems)
    else if (!r.reason) shell.print(paint('dim', 'Süre: ' + took(r.timeMs)))
    if (r.image && q.type === 'plot') set({ bottomTab: 'figure' })
  } catch (e) { shell.print(paint('red', (e as Error).message)) }
  finally { set({ run: null }); shell.setMode('shell') }
}
export function stopRun(): void { if (get().run || get().checking) void api.stop() }

/** The Turkish explanation first, then the engine's own words. */
function showProblems(p: Problems): void {
  for (const d of p.diagnostics) {
    shell.print(paint('red', 'Hata') + (d.line ? paint('yellow', `  ${d.line}. satır`) : '') + (d.tr ? '  ' + d.tr : ''))
    shell.print(paint('dim', d.message))
  }
}

// --- checking ---
export async function check(): Promise<void> {
  const s = get(), q = question(s)
  if (s.checking || s.run) return
  if (isAnswerType(q.type)) return checkAnswer(q)
  if (!engineReady()) return
  showTerminal(); set({ checking: true })
  shell.echo('check'); shell.setMode('busy')
  if (s.settings.formatOnSave) await formatCode()
  await editor.flush()
  try {
    const { result: r, state, reveal, contests } = await api.check(q.id, editor.value())
    set(x => ({ results: { ...x.results, [q.id]: r }, states: { ...x.states, [q.id]: state }, contests, ...(r.image ? { images: { ...x.images, [q.id]: r.image } } : {}), ...(reveal ? { reveals: { ...x.reveals, [q.id]: reveal } } : {}) }))
    setProblems(q.id, r.problems)
    report(r)
    const end = get().deadline[q.id]
    if (r.verdict === 'Accepted' && end && Date.now() > end) shell.print(paint('yellow', 'Doğru, ama süre dolduktan sonra çözdün.'))
    if (s.contests.some(c => c.endedAt === null) && contests.every(c => c.endedAt !== null)) { set({ view: 'contest' }); void loadExtras(q.id) }
  } catch (e) { shell.print(paint('red', (e as Error).message)) }
  finally { set({ checking: false }); shell.setMode('shell') }
}

function report(r: CheckResult): void {
  if (r.verdict === 'Syntax Error') { showProblems(r.problems!); set({ bottomTab: 'errors' }); return }
  const ok = r.verdict === 'Accepted'
  for (const t of r.tests) if (t.verdict !== 'Accepted') shell.print(`  Test ${t.index}${t.hidden ? paint('dim', ' (gizli)') : ''}  ${paint('red', VERDICTS[t.verdict])}`)
  if (r.tests.length < r.total) shell.print(paint('dim', `  Kalan ${r.total - r.tests.length} test çalıştırılmadı.`))
  shell.print(paint(ok ? 'green' : 'red', VERDICTS[r.verdict]))
  shell.print(`Geçen test: ${r.passed}/${r.total}`)
  shell.print('Süre: ' + took(r.timeMs))
  if (!ok && r.explain) shell.print(paint('yellow', r.explain))
  if (!ok && r.problems) for (const d of r.problems.diagnostics) shell.print(paint('dim', d.message))
}

async function checkAnswer(q: PublicQuestion): Promise<void> {
  const text = get().answers[q.id] ?? ''
  if (solved(get(), q.id)) return
  if (!text.trim()) { notify(q.options ? 'Önce bir seçenek işaretle.' : 'Önce tahminini yaz.'); return }
  set({ checking: true, leftTab: 'task' })
  shell.echo('check')
  try {
    const r = await api.answer(q.id, text)
    set(s => ({ answerResult: { ...s.answerResult, [q.id]: r.ok ? 'ok' : 'no' }, states: { ...s.states, [q.id]: r.state }, ...(r.reveal ? { reveals: { ...s.reveals, [q.id]: r.reveal } } : {}) }))
    shell.print(r.ok ? paint('green', VERDICTS.Accepted) + paint('dim', '  Kodun kilidi açıldı, değiştirip çalıştırabilirsin.') : paint('red', VERDICTS['Wrong Answer']))
  } finally { set({ checking: false }) }
}

// --- terminal commands ---
function command(line: string): void {
  const [c, ...a] = line.split(/\s+/), s = get(), q = question(s)
  const p = (t: string): void => shell.print(t)
  switch (c.toLocaleLowerCase('en')) {
    case 'help': case 'yardim': case 'yardım': case '?':
      for (const [k, v] of [['run', 'kodu çalıştırır (Ctrl+Enter)'], ['check', 'bütün testleri çalıştırır (Ctrl+Shift+Enter)'], ['task', 'soruyu yazar'], ['hint', 'sıradaki ipucunu açar'], ['next, prev', 'sorular arasında gezer'], ['cat ' + fileName(q), 'kodu yazar'], ['version', 'çalışan motoru yazar'], ['clear', 'terminali temizler']]) p(`  ${paint('blue', k.padEnd(14))}${paint('dim', v)}`)
      p(paint('dim', '  Kod çalışırken Ctrl+C durdurur. MATLAB komutları buraya değil, editöre yazılır.')); return
    case 'run': case 'calistir': case 'çalıştır': if (locked(s, q)) p(paint('yellow', 'Önce soruyu cevapla, sonra kodu çalıştırabilirsin.')); else void runCode(); return
    case 'check': case 'kontrol': case 'test': void check(); return
    case 'clear': case 'cls': case 'temizle': shell.clear(); return
    case 'task': case 'soru': p(`${q.title} ${paint('dim', `(${QUESTION_TYPES[q.type]}, ${q.difficulty})`)}`); p(q.body.replace(/`/g, '')); return
    case 'hint': case 'ipucu': {
      if (contestOf(s)) return p(paint('yellow', 'Yarışma sürerken ipucu kapalı.'))
      if ((s.hints[q.id] ?? []).length >= q.hintCount) return p('Başka ipucu yok.')
      void nextHint().then(() => shell.print((get().hints[q.id] ?? []).at(-1)?.replace(/`/g, '') ?? '')); return
    }
    case 'next': case 'sonraki': step(1); return
    case 'prev': case 'onceki': case 'önceki': step(-1); return
    case 'ls': case 'dir': p(fileName(q)); return
    case 'cat': case 'type': if (a[0] === fileName(q)) p(editor.value().trimEnd()); else p(`${a[0] ?? ''}: böyle bir dosya yok`); return
    case 'version': case 'surum': case 'sürüm': case 'ver': p(s.engine?.found ? `${s.engine.name}  ${paint('dim', s.engine.path)}` : 'Çalışan motor yok.'); return
    default: p(`${c}: komut bulunamadı. ${paint('dim', 'Komutlar için help yaz.')}`)
  }
}

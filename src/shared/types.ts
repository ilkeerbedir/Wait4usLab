// Shared vocabulary of the main process, the judge process and the interface.

export const QUESTION_TYPES = {
  mcq: 'Çoktan seçmeli',
  truefalse: 'Doğru yanlış',
  output: 'Çıktı tahmini',
  read: 'Kod okuma',
  fill: 'Eksik kodu tamamla',
  fix: 'Hatalı kodu düzelt',
  script: 'Betik yaz',
  function: 'Fonksiyon yaz',
  plot: 'Grafik çiz',
  vectorize: 'Döngüyü vektörleştir',
  timed: 'Süreli'
} as const
export type QuestionType = keyof typeof QUESTION_TYPES

const ANSWER_TYPES: QuestionType[] = ['mcq', 'truefalse', 'output', 'read']
/** Types that are answered by picking an option or typing text instead of writing code. */
export const isAnswerType = (t: QuestionType): boolean => ANSWER_TYPES.includes(t)

export type Difficulty = 'Kolay' | 'Orta' | 'Zor'

export interface Example { in: string; out: string }
/** What a figure has to show. Lines are given as MATLAB expressions and may be drawn in any order. */
export interface FigureSpec {
  title?: string; xlabel?: string; ylabel?: string; zlabel?: string; grid?: boolean
  /** Texts of the legend in their order, limits of the axes, `log` or `linear`. */
  legend?: string[]; xlim?: number[]; ylim?: number[]; xscale?: string; yscale?: string
  items?: { type?: string; x?: string; y?: string; z?: string; style?: string; marker?: string; color?: string; width?: number }[]
  /** Several axes in the order in which they are drawn, for example with subplot. */
  panels?: FigureSpec[]
}
export interface TestCase {
  /** Runs before the user's code, the variables it creates are given to the question. */
  setup?: string
  /** Runs after the user's code. Function questions need it, it calls the function. */
  call?: string
  /** Variable name -> MATLAB expression with the expected value. */
  vars?: Record<string, string>
  /** Expected text on the screen, only for questions that teach output. */
  out?: string
  figure?: FigureSpec
  hidden?: boolean; note?: string
}
export interface Limits { timeMs: number }
export interface Tolerance { rel: number; abs: number }

/** A real problem on another site that trains the same idea. */
export interface Target { site: 'MATLAB Cody'; name: string; level: string; url: string }
export const TARGET_URL = /^https:\/\/www\.mathworks\.com\/matlabcentral\/cody\/problems\/\d+-[a-z0-9-]+$/

export interface Question {
  id: string
  type: QuestionType
  title: string
  difficulty: Difficulty
  subtopic?: string
  body: string
  input?: string
  output?: string
  constraints?: string[]
  examples?: Example[]
  hints: string[]
  /** Explanation, shown only after the question is solved. */
  why: string
  /** Reference solution, shown only after the question is solved. */
  solution?: string
  /** Starter code for code questions, the code under study for answer questions. */
  code: string
  cursor?: { line: number; column: number }
  options?: string[]
  answer?: number | string
  tests?: TestCase[]
  /** Name of the function to write, the code is then saved as <func>.m instead of main.m. */
  func?: string
  /** Names the code must not use, and names it has to use. */
  ban?: string[]
  use?: string[]
  tolerance?: Partial<Tolerance>
  limits?: Partial<Limits>
  minutes?: number
  targets?: Target[]
  /** Extra practice: listed in its topic but not part of the path through the course. */
  extra?: boolean
}
export interface Topic { id: string; questions: Question[] }
export interface Pack { id: string; title: string; topics: Topic[] }
export interface CurriculumTopic { id: string; no: number; tr: string; en: string; course: string }
export interface Course { id: string; title: string }
/** One part of a lesson, `covers` are the subtopics whose questions it explains. */
export interface LessonPart { title: string; covers: string[]; body: string }
export interface Lesson { id: string; title: string; body: string; parts: LessonPart[] }

/** What the interface gets: answers, solutions and hidden tests are removed. */
export type PublicQuestion = Omit<Question, 'answer' | 'tests' | 'why' | 'solution' | 'hints'> & {
  topicId: string; packId: string; hintCount: number; testCount: number; hiddenCount: number; limits: Limits; /** Variables that are ready before the code runs. */ given: string
}

export type Verdict = 'Accepted' | 'Wrong Answer' | 'Syntax Error' | 'Runtime Error' | 'Time Limit Exceeded'
export const VERDICTS: Record<Verdict, string> = { Accepted: 'Doğru', 'Wrong Answer': 'Yanlış', 'Syntax Error': 'Yazım hatası', 'Runtime Error': 'Çalışma hatası', 'Time Limit Exceeded': 'Süre doldu' }

/** A value of the engine as text: class, size, elements in column order, imaginary parts. */
export interface Value { c: string; s: number[]; v?: any[]; i?: (number | string)[]; f?: string; big?: boolean; sparse?: boolean; other?: boolean }
export interface Diagnostic { line: number; column: number; message: string; tr: string | null }
export interface Problems { diagnostics: Diagnostic[]; raw: string }
export interface TestResult {
  index: number; hidden: boolean; verdict: Verdict; timeMs: number
  input?: string; expected?: string; actual?: string
  /** Points at the cause without giving the solution away. */
  explain?: string
}
export interface CheckResult { verdict: Verdict; problems: Problems | null; tests: TestResult[]; total: number; passed: number; timeMs: number; explain?: string; image?: string }
export interface Variable { name: string; size: string; type: string; value: string }
export interface RunResult {
  out: string; problems: Problems | null; vars: Variable[]; image?: string; timeMs: number
  /** Why the engine had to be stopped, empty after a normal end. */
  reason: string; tr: string | null
}
export interface Reveal { why: string; solution: string | null }
export type EngineKind = 'matlab' | 'octave'
export interface EngineChoice { kind: EngineKind; path: string; name: string }
export interface EngineInfo { found: boolean; kind: EngineKind | null; name: string; path: string; startMs: number; graphics: boolean; all: EngineChoice[]; error?: string }
/** One line of the report that tries every question on the installed engine. */
export interface SelfTestProgress { done: number; total: number; failed: number }

export interface QuestionState {
  solvedAt: number | null; firstTry: boolean; wrong: number; hints: number; bookmarked: boolean; due: string | null
  answer: string | null; lastVerdict: Verdict | null
}
export interface Settings {
  fontSize: number; terminalFontSize: number; tabSize: 2 | 4 | 8; wordWrap: boolean; minimap: boolean; completion: boolean
  formatOnSave: boolean; engine: 'auto' | EngineKind; matlabPath: string; octavePath: string; workspace: string
  leftPct: number; bottomPct: number; leftOpen: boolean; bottomOpen: boolean; lastQuestion: string
  window: { width: number; height: number; x?: number; y?: number; maximized: boolean } | null
}
export const DEFAULT_SETTINGS: Settings = {
  fontSize: 16, terminalFontSize: 15, tabSize: 4, wordWrap: false, minimap: false, completion: true, formatOnSave: false,
  engine: 'auto', matlabPath: '', octavePath: '', workspace: 'main', leftPct: 35.7, bottomPct: 33, leftOpen: true, bottomOpen: true, lastQuestion: '', window: null
}

export interface Note { question: string; body: string; updated: number }
export interface ContestEntry { question: string; wrong: number; solvedAt: number | null }
export interface Contest { id: number; startedAt: number; minutes: number; endedAt: number | null; entries: ContestEntry[] }
export const contestWorkspace = (id: number): string => 'yarisma-' + id
export const contestSolved = (c: Contest): number => c.entries.filter(e => e.solvedAt !== null).length
export const contestEnd = (c: Contest): number => c.endedAt ?? c.startedAt + c.minutes * 60000

export interface Boot {
  packs: { id: string; title: string; builtin: boolean; count: number }[]
  courses: Course[]
  curriculum: CurriculumTopic[]
  lessons: Lesson[]
  questions: PublicQuestion[]
  states: Record<string, QuestionState>
  settings: Settings
  workspaces: string[]
  contests: Contest[]
  packErrors: string[]
  dataDir: string
  version: string
}
export interface Stats {
  attempts: number; accepted: number; firstTry: number
  totalSeconds: number; todaySeconds: number; weekSeconds: number
  /** Average time spent on a question until it was solved, null while nothing is solved. */
  averageSolveSeconds: number | null
  days: Record<string, { seconds: number; solved: number; attempts: number }>
  topics: Record<string, { attempts: number; accepted: number }>
}

import { contextBridge, ipcRenderer } from 'electron'
import type { Boot, CheckResult, Contest, EngineInfo, EngineKind, Note, QuestionState, Reveal, RunResult, SelfTestProgress, Settings, Stats } from '@shared/types'

/** Everything the interface may ask the main process for. */
interface Api {
  boot(): Promise<Boot>
  engine(): Promise<EngineInfo | null>
  detect(): Promise<EngineInfo | null>
  pickEngine(kind: EngineKind): Promise<Settings | null>
  openPage(url: string): Promise<void>
  selfTest(): Promise<{ path?: string; failed?: number; error?: string }>
  setSettings(p: Partial<Settings>): Promise<Settings>
  draft(ws: string, id: string): Promise<string | null>
  saveDraft(ws: string, id: string, code: string): Promise<void>
  note(id: string): Promise<string>
  notes(): Promise<Note[]>
  saveNote(id: string, body: string): Promise<void>
  bookmark(id: string): Promise<QuestionState>
  hint(id: string, n: number): Promise<{ text: string | null; state: QuestionState }>
  hints(id: string): Promise<string[]>
  reveal(id: string): Promise<Reveal | null>
  answer(id: string, text: string): Promise<{ ok: boolean; state: QuestionState; reveal: Reveal | null }>
  check(id: string, code: string): Promise<{ result: CheckResult; state: QuestionState; reveal: Reveal | null; contests: Contest[] }>
  run(id: string, code: string): Promise<RunResult>
  stop(): Promise<void>
  openTarget(url: string): Promise<void>
  study(sec: number, id: string | null): Promise<void>
  stats(): Promise<Stats>
  addWorkspace(n: string): Promise<string[]>
  removeWorkspace(n: string): Promise<string[]>
  startContest(minutes: number, ids: string[]): Promise<Contest[]>
  finishContest(): Promise<Contest[]>
  contests(): Promise<Contest[]>
  addPack(): Promise<{ error?: string | null; boot?: Boot }>
  removePack(id: string): Promise<Boot>
  exportData(): Promise<{ path?: string; error?: string }>
  importData(): Promise<{ boot?: Boot; path?: string; error?: string }>
  openData(): Promise<string>
  fullscreen(): Promise<void>
}
const CALLS: (keyof Api)[] = ['boot', 'engine', 'detect', 'pickEngine', 'openPage', 'selfTest', 'setSettings', 'draft', 'saveDraft', 'note', 'notes', 'saveNote', 'bookmark', 'hint', 'hints', 'reveal', 'answer', 'check', 'run', 'stop', 'openTarget', 'study', 'stats',
  'addWorkspace', 'removeWorkspace', 'startContest', 'finishContest', 'contests', 'addPack', 'removePack', 'exportData', 'importData', 'openData', 'fullscreen']

const on = <T>(channel: string) => (f: (d: T) => void): (() => void) => {
  const g = (_: unknown, d: T): void => f(d)
  ipcRenderer.on(channel, g)
  return () => { ipcRenderer.off(channel, g) }
}
const bridge = {
  ...(Object.fromEntries(CALLS.map(n => [n, (...args: unknown[]) => ipcRenderer.invoke('api', n, args)])) as unknown as Api),
  onEngine: on<EngineInfo | null>('engine'),
  onSelfTest: on<SelfTestProgress>('selftest')
}
export type Bridge = typeof bridge
contextBridge.exposeInMainWorld('api', bridge)

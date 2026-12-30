// Talks to MATLAB or Octave in a process of its own, so nothing that hangs there can freeze the window.
import './stdio'
import { existsSync } from 'node:fs'
import { readFile, rm, writeFile } from 'node:fs/promises'
import type { EngineChoice, EngineInfo, Question, RunResult, SelfTestProgress, Settings } from '@shared/types'
import { check, run } from './check'
import { findEngines } from './detect'
import { Engine } from './engine'
import { report, selfTest, type SelfTestInput } from './selftest'

export interface Paths { build: string; server: string; /** remembers the engine of the last start */ memory: string }
export type EngineSettings = Pick<Settings, 'engine' | 'matlabPath' | 'octavePath'>
export type JudgeRequest =
  | { op: 'detect'; settings: EngineSettings; again: boolean }
  | { op: 'check'; question: Question; code: string }
  | { op: 'run'; question: Question | null; code: string }
  | { op: 'stop' }
  | { op: 'selftest'; input: SelfTestInput }
  | { op: 'close' }
export type JudgeEvent = { type: 'engine'; info: EngineInfo | null } | { type: 'selftest'; progress: SelfTestProgress }

const port = process.parentPort, paths = JSON.parse(process.argv[2]) as Paths
const NONE: EngineInfo = { found: false, kind: null, name: '', path: '', startMs: 0, graphics: false, all: [] }
const emit = (event: JudgeEvent): void => port.postMessage({ event })

let engine: Engine | null = null, info: EngineInfo = NONE, turn = 0
/** Settled when the engine has started or could not be started. */
let starting: Promise<void> = Promise.resolve()
/** One job after the other, there is only one engine. */
let queue: Promise<unknown> = Promise.resolve()

async function launch(c: EngineChoice): Promise<void> {
  const e = (engine = new Engine(c, paths.build, paths.server))
  await e.start()
  info = { ...info, found: true, kind: c.kind, path: c.path, startMs: e.startMs, graphics: e.graphics, error: undefined, name: c.kind === 'matlab' ? 'MATLAB R' + e.version.replace(/^R/, '') : 'Octave ' + e.version.split('.').slice(0, 2).join('.') }
}
/** The engine that worked last time and the ones that did not start. Looking for engines again would only cost time at every start. */
interface Memory { choice: EngineChoice; failed: string[] }
const recall = async (): Promise<Memory | null> => { try { return JSON.parse(await readFile(paths.memory, 'utf8')) as Memory } catch { return null } }
const allowed = (s: EngineSettings, c: EngineChoice): boolean => (s.engine === 'auto' || s.engine === c.kind) && [c.path, ''].includes(c.kind === 'matlab' ? s.matlabPath : s.octavePath)

function detect(s: EngineSettings, again: boolean): Promise<EngineInfo> {
  const mine = ++turn
  engine?.stopNow(); engine = null
  emit({ type: 'engine', info: null })
  starting = (async () => {
    const errors: string[] = [], failed: string[] = [], old = again ? null : await recall()
    if (mine !== turn) return
    if (old && allowed(s, old.choice) && existsSync(old.choice.path)) {
      try {
        info = { ...NONE, all: [old.choice] }
        await launch(old.choice)
        if (mine !== turn) return
        emit({ type: 'engine', info })
        // the full list follows, a better engine that was installed meanwhile is used from the next start on
        void findEngines(s.matlabPath, s.octavePath).then(all => {
          if (mine !== turn) return
          info = { ...info, all }; emit({ type: 'engine', info })
          const best = all.find(c => allowed(s, c) && !old.failed.includes(c.path))
          if (best && best.path !== old.choice.path) void rm(paths.memory, { force: true })
        })
        return
      } catch { if (mine !== turn) return }
    }
    const all = await findEngines(s.matlabPath, s.octavePath)
    if (mine !== turn) return
    info = { ...NONE, all }
    // the newest MATLAB comes first, Octave only when no MATLAB starts
    for (const c of all.filter(c => s.engine === 'auto' || c.kind === s.engine)) {
      try { await launch(c); void writeFile(paths.memory, JSON.stringify({ choice: c, failed } satisfies Memory)).catch(() => {}); break } catch (e) { if (mine !== turn) return; errors.push((e as Error).message); failed.push(c.path) }
    }
    if (mine !== turn) return
    if (!info.found) info.error = errors[0]
    emit({ type: 'engine', info })
  })()
  return starting.then(() => info)
}
/** The running engine. After an endless loop or a quit it is started again here. */
async function ready(): Promise<Engine> {
  await starting
  if (engine?.alive) return engine
  if (!info.found) throw new Error('MATLAB ya da Octave bulunamadı. Ayarlar sayfasındaki Motor bölümüne bak.')
  const choice = engine!.choice, mine = turn
  emit({ type: 'engine', info: null })
  starting = launch(choice).then(() => { if (mine === turn) emit({ type: 'engine', info }) }, e => { if (mine === turn) { info = { ...info, found: false, error: (e as Error).message }; emit({ type: 'engine', info }) } })
  return ready()
}
/** Set when the user presses Stop while the engine is still starting. */
let cancelled = false
const later = <T>(f: () => Promise<T>): Promise<T> => { const r = queue.then(f, f); queue = r.catch(() => {}); return r }
/** The interface gets the picture itself, the file belongs to the engine's folder. */
async function withImage<T extends { image?: string }>(r: T): Promise<T> {
  if (!r.image) return r
  const data = await readFile(r.image).catch(() => null)
  void rm(r.image, { force: true }).catch(() => {})
  return { ...r, image: data ? 'data:image/png;base64,' + data.toString('base64') : undefined }
}

async function handle(m: JudgeRequest): Promise<unknown> {
  switch (m.op) {
    case 'detect': return detect(m.settings, m.again)
    case 'check': case 'run': return later(async () => {
      cancelled = false
      const e = await ready()
      if (cancelled) return { out: '', problems: null, vars: [], timeMs: 0, reason: 'durduruldu', tr: null } satisfies RunResult
      const r = await withImage(m.op === 'check' ? await check(e, m.question, m.code) : await run(e, m.question, m.code))
      if (engine && !engine.alive) void ready().catch(() => {}) // start again now, so the next run does not wait
      return r
    })
    case 'stop': cancelled = true; engine?.stopRun(); return null
    case 'selftest': return later(async () => {
      await ready()
      const e = engine!, r = await selfTest(m.input, ready, progress => emit({ type: 'selftest', progress }))
      return { text: report(r, info, e.version, m.input.appVersion), failed: r.findings.length }
    })
    case 'close': turn++; engine?.stopNow(); return null
  }
}

port.on('message', async e => {
  const { id, req } = e.data as { id: number; req: JudgeRequest }
  try { port.postMessage({ id, result: await handle(req) }) }
  catch (err) { port.postMessage({ id, error: (err as Error).message }) }
})
process.on('exit', () => engine?.stopNow())

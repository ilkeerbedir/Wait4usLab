import { execFile, spawn, type ChildProcess } from 'node:child_process'
import { copyFile, mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises'
import { basename, join } from 'node:path'
import type { EngineError } from '@shared/diagnostics'
import type { Axes } from '@shared/compare'
import { assignedNames, usedNames } from '@shared/lexer'
import type { EngineChoice, Value } from '@shared/types'
import { octaveEnv } from './detect'

const WIN = process.platform === 'win32'
const sleep = (ms: number): Promise<void> => new Promise(r => setTimeout(r, ms))

/** One test or one run, see w4u_server.m. */
export interface Step { setup?: string; script?: string; call?: string; vars?: Record<string, string>; figure?: boolean }
export interface Answer {
  t: number; ms: number; long: boolean; out: string; err: EngineError | null
  vars: Record<string, Value | null>; want: Record<string, Value>; figs?: Axes[]; image?: boolean; imageError?: string; broken?: string
}
export interface Job { op: 'run' | 'check'; files: Record<string, string>; steps: Step[]; /** code that needs the slow way of clearing the engine */ full?: boolean; /** time for each step */ limitMs: number; image?: boolean }
export interface JobResult { answers: Answer[]; /** what ended the job before all steps were done */ stopped: 'time' | 'quit' | 'user' | null; imageFile?: string; /** the last words of an engine that ended by itself */ said?: string }

export class EngineFailure extends Error {}

/** Text that only makes sense in the engine's own window: links, bells, the markers around warnings. */
export const clean = (s: string): string => s.replace(/<a\s+href[^>]*>|<\/a>/gi, '').replace(/([[\]])\x08/g, '$1').replace(/\r\n/g, '\n').replace(/[\x00-\x08\x0b-\x1f\x7f]/g, '')

/** Keeps one MATLAB or Octave process open and talks to it through files. */
export class Engine {
  private proc: ChildProcess | null = null
  private pid = 0
  private dir = ''
  private seq = 0
  private gone = true
  private tail = ''
  private beat: NodeJS.Timeout | null = null
  private cancel: (() => void) | null = null
  private static starts = 0
  startMs = 0
  version = ''
  graphics = false

  /** `root` is a folder of our own, `server` the path of w4u_server.m. */
  constructor(readonly choice: EngineChoice, private root: string, private server: string, private startLimitMs = 180_000) {}

  get alive(): boolean { return !this.gone && (!this.pid || this.pid === this.proc?.pid || isRunning(this.pid)) }

  async start(): Promise<void> {
    this.stopNow()
    this.dir = join(this.root, `bridge-${process.pid}-${++Engine.starts}`); this.seq = 0; this.tail = ''; this.pid = 0
    await mkdir(join(this.dir, 'jobs'), { recursive: true })
    await copyFile(this.server, join(this.dir, 'w4u_server.m'))
    let n = 0
    const alive = join(this.dir, 'alive.txt'), touch = (): void => { writeFile(alive, String(++n)).catch(() => {}) }
    await writeFile(alive, '0')
    const t0 = performance.now(), { path, kind } = this.choice
    // MATLAB: documented startup options. -batch runs without the desktop, writes to stdout and stops with an error instead of asking.
    const args = kind === 'matlab'
      ? ['-sd', this.dir, '-noFigureWindows', ...(WIN ? ['-wait'] : []), '-batch', 'w4u_server']
      : ['--norc', '--no-history', '--quiet', ...(/^octave-cli/i.test(basename(path)) ? [] : ['--no-gui']), '--eval', 'w4u_server']
    const env: NodeJS.ProcessEnv = { ...process.env, ...(kind === 'octave' ? octaveEnv(path) : {}) }
    delete env.ELECTRON_RUN_AS_NODE; delete env.NODE_OPTIONS
    const p = (this.proc = spawn(path, args, { cwd: this.dir, env, windowsHide: true, detached: !WIN, stdio: ['ignore', 'pipe', 'pipe'] }))
    this.gone = false
    let left: string | null = null
    // the text has to be read even if nobody needs it, a full pipe would block the engine
    const take = (d: Buffer): void => { this.tail = (this.tail + d.toString('utf8')).slice(-4000) }
    p.stdout!.on('data', take); p.stderr!.on('data', take)
    p.on('error', e => { left = e.message; this.gone = true })
    p.on('exit', code => {
      // on Windows bin\matlab.exe is only a starter, the real process can live longer
      if (this.proc !== p || (this.pid && this.pid !== p.pid && isRunning(this.pid)) || (!this.pid && code === 0 && WIN && kind === 'matlab')) return
      left ??= ''; this.gone = true
    })
    this.beat = setInterval(touch, 2000)
    const ready = join(this.dir, 'ready.txt')
    for (;;) {
      const text = await readFile(ready, 'utf8').catch(() => '')
      if (text.endsWith('\n')) {
        const j = JSON.parse(text) as { version: string; pid: number; library: boolean; graphics: string }
        if (!j.library) { this.stopNow(); throw new EngineFailure('Octave açıldı ama kendi fonksiyon klasörünü bulamadı. Kurulumu bozuk olabilir.') }
        this.pid = j.pid; this.version = j.version; this.graphics = !!j.graphics; this.startMs = Math.round(performance.now() - t0)
        return
      }
      if (this.gone || performance.now() - t0 > this.startLimitMs) {
        const why = this.gone ? 'açılmadan kapandı' : 'zamanında açılmadı', said = clean(this.tail || left || '').trim()
        this.stopNow()
        throw new EngineFailure(`${this.choice.name} ${why}.${said ? '\n' + said : ''}`)
      }
      await sleep(performance.now() - t0 < 3000 ? 10 : 100)
    }
  }

  /** Runs one job. The engine is stopped when a step takes too long, the caller starts it again. */
  async run(job: Job): Promise<JobResult> {
    let userStop = false
    this.cancel = () => { userStop = true }
    const n = ++this.seq, folder = join(this.dir, 'jobs', String(n)), answer = join(this.dir, `res-${n}.txt`), request = join(this.dir, `req-${n}.txt`), image = job.image ? join(this.dir, `figure-${n}.png`) : ''
    await mkdir(folder)
    for (const [name, text] of Object.entries(job.files)) await writeFile(join(folder, name), text.endsWith('\n') ? text : text + '\n')
    const pack = (l: string[], sep: number): string => l.join(String.fromCharCode(sep))
    const text = pack([pack([job.op, folder, image, pack(Object.keys(job.files).map(f => f.replace(/\.m$/, '')), 29), job.full ? '1' : ''], 31), ...job.steps.map(s => pack([s.setup ?? '', s.script ?? '', s.call ?? '', pack(Object.keys(s.vars ?? {}), 29), pack(Object.values(s.vars ?? {}), 29), s.figure ? '1' : '', needsSetup(s) ? '1' : ''], 31))], 30)
    await writeFile(request + '.tmp', text); await rename(request + '.tmp', request) // the engine never sees half a request
    const answers: Answer[] = []
    let stopped: JobResult['stopped'] = null, used = 0, since = performance.now(), looked = since
    for (;;) {
      const all = await readFile(answer, 'utf8').catch(() => '')
      for (let nl = all.indexOf('\n', used); nl >= 0; nl = all.indexOf('\n', used)) {
        const line = all.slice(used, nl); used = nl + 1; since = performance.now()
        if (line === 'END') { this.cancel = null; void this.tidy(n); return { answers, stopped: null, ...(image && answers.some(a => a.image) ? { imageFile: image } : {}) } }
        const a = JSON.parse(line) as Answer
        if (a.broken) throw new EngineFailure('Motor bu isteği işleyemedi: ' + a.broken)
        a.out = clean(a.out); if (a.err) a.err.message = clean(a.err.message)
        answers.push(a)
      }
      const now = performance.now()
      if (this.pid !== this.proc?.pid && now - looked > 500) { looked = now; if (!isRunning(this.pid)) this.gone = true }
      if (userStop) stopped = 'user'
      else if (now - since > job.limitMs) stopped = 'time'
      else if (this.gone) stopped = 'quit'
      if (stopped) { this.cancel = null; const said = clean(this.tail).trim().split('\n').slice(-4).join('\n'); this.stopNow(); return { answers, stopped, ...(stopped === 'quit' && said ? { said } : {}) } }
      await sleep(now - since < 1000 ? 3 : 25)
    }
  }
  stopRun(): void { this.cancel?.() }

  private async tidy(n: number): Promise<void> {
    for (const f of [`req-${n}.txt`, `res-${n}.txt`, join('jobs', String(n))]) await rm(join(this.dir, f), { recursive: true, force: true }).catch(() => {})
  }

  /** Ends the process at once, with everything it started. */
  stopNow(): void {
    if (this.beat) clearInterval(this.beat)
    this.beat = null
    const p = this.proc, pid = this.pid, dir = this.dir
    this.proc = null; this.gone = true
    if (!p) return
    p.removeAllListeners('exit')
    if (WIN) { for (const id of new Set([p.pid, pid])) if (id) execFile('taskkill', ['/PID', String(id), '/T', '/F'], { windowsHide: true }, () => {}) }
    else { try { process.kill(-p.pid!, 'SIGKILL') } catch { /* it is already gone */ } }
    if (dir) setTimeout(() => { rm(dir, { recursive: true, force: true, maxRetries: 3 }).catch(() => {}) }, WIN ? 1500 : 50).unref()
  }
}
/** Most expected values are plain numbers. Only the others need the given variables. */
function needsSetup(s: Step): boolean {
  if (!s.setup || !s.vars) return false
  const given = new Set(assignedNames(s.setup))
  return Object.values(s.vars).some(e => [...usedNames(e)].some(n => given.has(n)))
}
function isRunning(pid: number): boolean { try { process.kill(pid, 0); return true } catch (e) { return (e as NodeJS.ErrnoException).code === 'EPERM' } }

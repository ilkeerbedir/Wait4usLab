// A windowed app on Windows may have no standard output. Node touches process.stderr when a child process closes,
// which would crash this process, so missing streams are replaced with silent ones.
import { Writable } from 'node:stream'

for (const name of ['stdout', 'stderr'] as const) {
  try { void process[name].writable } catch {
    Object.defineProperty(process, name, { configurable: true, value: new Writable({ write: (_c, _e, done) => done() }) })
  }
}

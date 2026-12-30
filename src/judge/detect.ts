import { execFile } from 'node:child_process'
import { existsSync } from 'node:fs'
import { readdir, readFile } from 'node:fs/promises'
import { basename, delimiter, dirname, join, resolve } from 'node:path'
import type { EngineChoice, EngineKind } from '@shared/types'

const WIN = process.platform === 'win32', EXE = WIN ? '.exe' : ''
const env = (k: string): string => process.env[k] ?? ''
const output = (cmd: string, args: string[], extra: NodeJS.ProcessEnv = {}): Promise<string> => new Promise(res => { execFile(cmd, args, { timeout: 15000, windowsHide: true, env: { ...process.env, ...extra } }, (_e, out) => res(String(out ?? ''))) })
const inside = async (dir: string, name: RegExp): Promise<string[]> => (dir ? (await readdir(dir).catch(() => [] as string[])).filter(d => name.test(d)).map(d => join(dir, d)) : [])
const onPath = (names: string[]): string[] => (env('PATH') || env('Path')).split(delimiter).filter(Boolean).flatMap(d => names.map(n => join(d, n + EXE)))
/** Newest version first: 11.3.0 before 9.4.0, R2025b before R2025a. */
const newest = (a: string, b: string): number => b.localeCompare(a, 'en', { numeric: true })

export async function matlabPaths(): Promise<string[]> {
  const roots: string[] = []
  for (const d of new Set([env('ProgramFiles'), env('ProgramW6432'), 'C:\\Program Files'])) if (WIN && d) roots.push(...await inside(join(d, 'MATLAB'), /^R20\d\d[ab]$/i))
  // an installation on another drive is only known to the registry
  if (WIN) for (const m of (await output('reg', ['query', 'HKLM\\SOFTWARE\\MathWorks\\MATLAB', '/s', '/v', 'MATLABROOT'])).matchAll(/MATLABROOT\s+REG_SZ\s+(.+)/gi)) roots.push(m[1].trim())
  if (process.platform === 'linux') roots.push(...await inside('/usr/local/MATLAB', /^R20\d\d[ab]$/))
  if (process.platform === 'darwin') roots.push(...await inside('/Applications', /^MATLAB_R20\d\d[ab]\.app$/))
  return unique([...roots.sort(newest).map(r => join(r, 'bin', 'matlab' + EXE)), ...onPath(['matlab'])])
}
export async function octavePaths(): Promise<string[]> {
  const roots: string[] = []
  if (WIN) {
    for (const d of new Set([join(env('ProgramFiles') || 'C:\\Program Files', 'GNU Octave'), join(env('LOCALAPPDATA'), 'Programs', 'GNU Octave'), join(env('USERPROFILE'), 'GNU Octave'), 'C:\\Octave', 'C:\\GNU Octave'])) roots.push(...await inside(d, /^octave-\d/i))
  }
  const list = roots.sort((a, b) => newest(basename(a), basename(b))).map(r => join(r, 'mingw64', 'bin', 'octave-cli.exe'))
  return unique([...list, ...onPath(['octave-cli', 'octave'])])
}
const unique = (l: string[]): string[] => { const seen = new Set<string>(); return l.map(p => resolve(p)).filter(p => { const k = WIN ? p.toLowerCase() : p; return existsSync(p) && !seen.has(k) && seen.add(k) }) }

async function release(path: string): Promise<string> {
  const root = dirname(dirname(path)), folder = /R20\d\d[ab]/i.exec(basename(root))?.[0]
  if (folder) return folder
  return /<release>\s*(R20\d\d[ab])/i.exec(await readFile(join(root, 'VersionInfo.xml'), 'utf8').catch(() => ''))?.[1] ?? ''
}
export const octaveName = (version: string): string => 'Octave ' + version.split('.').slice(0, 2).join('.')

/** Everything that could run the code, the best one first. A path from the settings comes before the ones that were found. */
export async function findEngines(matlabPath: string, octavePath: string): Promise<EngineChoice[]> {
  const out: EngineChoice[] = [], named = async (kind: EngineKind, path: string): Promise<void> => {
    // asking Octave for its version means starting it, the name of its folder is faster
    const v = kind === 'matlab' ? await release(path) : /octave-(\d+\.\d+(?:\.\d+)?)/i.exec(dirname(path))?.[1] ?? /version (\d+\.\d+(?:\.\d+)?)/.exec(await output(path, ['--version'], octaveEnv(path)))?.[1] ?? ''
    out.push({ kind, path, name: kind === 'matlab' ? ('MATLAB ' + v).trim() : v ? octaveName(v) : 'Octave' })
  }
  for (const p of matlabPath && existsSync(matlabPath) ? [matlabPath] : await matlabPaths()) await named('matlab', p)
  // the newest Octave is enough, asking each one for its version takes time
  const oct = octavePath && existsSync(octavePath) ? octavePath : (await octavePaths())[0]
  if (oct) await named('octave', oct)
  return out
}

/** Octave finds its own functions through OCTAVE_HOME, the start scripts of its Windows version set it as well. */
export function octaveEnv(path: string): NodeJS.ProcessEnv {
  const home = dirname(dirname(path)), extra: NodeJS.ProcessEnv = {}
  if (existsSync(join(home, 'share', 'octave'))) extra.OCTAVE_HOME = home
  if (WIN) {
    const key = Object.keys(process.env).find(k => k.toLowerCase() === 'path') ?? 'PATH'
    extra[key] = [join(home, 'bin'), join(dirname(home), 'usr', 'bin'), process.env[key]].join(delimiter)
  }
  return extra
}

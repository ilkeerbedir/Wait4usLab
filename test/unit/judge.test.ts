import { afterAll, describe, expect, it } from 'vitest'
import { chmodSync, existsSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { check, run } from '../../src/judge/check'
import { findEngines } from '../../src/judge/detect'
import { Engine } from '../../src/judge/engine'
import { parsePack } from '@shared/schema'
import type { Question } from '@shared/types'
import { TestEngine } from './engine'

const load = (f: string): Question[] => { const r = parsePack(readFileSync(f, 'utf8')); if ('error' in r) throw new Error(r.error); return r.pack.topics.flatMap(t => t.questions) }
const all = [...load('packs/temeller.json'), ...load('docs/ornek-paket.json')], q = (id: string): Question => all.find(x => x.id === id)!
const engine = new TestEngine(), go = async (code: string, x: Question | null = null) => run(await engine.get(), x, code), test = async (x: Question, code: string) => check(await engine.get(), x, code)
afterAll(() => engine.close())
const short = { ...q('vek-toplam'), limits: { timeMs: 700 } }

describe('running code', () => {
  it('shows output, variables and time', async () => {
    const r = await go("x = 3;\ny = [1 2 3]\ns = 'volt';\nz = 3 + 4i;\nk = x > 2;\nm = [1 2; 3 4];\n")
    expect(r.problems).toBeNull(); expect(r.out).toContain('y =')
    expect(Object.fromEntries(r.vars.map(v => [v.name, [v.size, v.type, v.value]]))).toEqual({ x: ['1x1', 'double', '3'], y: ['1x3', 'double', '[1 2 3]'], s: ['1x4', 'char', "'volt'"], z: ['1x1', 'double (karmaşık)', '3 + 4i'], k: ['1x1', 'logical', 'true'], m: ['2x2', 'double', '[1 2; 3 4]'] })
  })
  it('keeps what was printed before an error and names the line', async () => {
    const r = await go("disp('once')\nx = 5\ny = x + yok;\ndisp('sonra')\n")
    expect(r.out).toContain('once'); expect(r.out).toContain('5'); expect(r.out).not.toContain('sonra')
    expect(r.problems!.diagnostics[0]).toMatchObject({ line: 3, column: 9 }); expect(r.problems!.diagnostics[0].tr).toMatch(/^yok tanımlı değil/); expect(r.problems!.raw).toContain("'yok'")
  })
  it('Turkish letters survive in texts', async () => { expect((await go("disp('ığüşöçİ')\n")).out.trim()).toBe('ığüşöçİ') })
  it('the given variables of a question are there', async () => {
    const r = await go(q('isl-hipotenus').solution!, q('isl-hipotenus'))
    expect(r.vars.map(v => v.name)).toEqual(['a', 'b', 'c'])
  })
  it('a function question runs its first example', async () => {
    const r = await go(q('ornek-fonksiyon').solution!, q('ornek-fonksiyon'))
    expect(r.problems).toBeNull(); expect(r.out.replace(/\s+/g, ' ').trim()).toBe('y = 9')
  })
  it('nothing is left for the next run', async () => {
    await go("eski = 1; format long; rand(1, 5); global g; g = 2; figure; cd('..'); addpath(pwd); warning('off', 'all'); fopen('birak.txt', 'w');\n")
    const a = await go("disp(pi)\nr = rand(1);\nn = numel(findall(0, 'Type', 'figure'));\np = path;\n"), b = await go('r = rand(1);\np = path;\n'), v = (x: typeof a, n: string) => x.vars.find(y => y.name === n)?.value
    expect(a.out.trim()).toBe('3.1416'); expect(a.vars.map(x => x.name)).toEqual(['n', 'p', 'r']); expect(v(a, 'n')).toBe('0'); expect(v(a, 'r')).toBe(v(b, 'r')); expect(v(a, 'p')).toBe(v(b, 'p'))
  })
  it('gives the figure as a picture', async () => {
    const r = await go("plot(1:3, [2 4 3], '--')\ntitle('Deneme')\n")
    expect(r.image && existsSync(r.image)).toBe(true); expect(readFileSync(r.image!).subarray(1, 4).toString()).toBe('PNG')
  }, 60_000)
})

describe('code that must not block the app', () => {
  const works = async (): Promise<void> => { const r = await go('x = 1;'); expect(r.vars[0]).toMatchObject({ name: 'x', value: '1' }) }
  it('endless loop: the check ends, the next code runs', async () => {
    const r = await test(short, 'toplam = 0;\nwhile true\n    toplam = toplam + 1;\nend\n')
    expect(r.verdict).toBe('Time Limit Exceeded'); expect(r.explain).toMatch(/while koşulu/); expect(r.tests).toHaveLength(1)
    expect((await engine.get()).alive).toBe(true); await works()
    expect((await test(short, short.solution!)).verdict).toBe('Accepted')
  })
  it('endless output', async () => { expect((await test(short, "while true\n    disp('a')\nend\n")).verdict).toBe('Time Limit Exceeded'); await works() })
  it('quit and exit', async () => {
    for (const c of ['quit', 'exit(3)']) { const r = await go(c); expect(r.reason).toBe('yarıda kaldı'); expect(r.tr).toMatch(/quit/); await works() }
    expect(await test(short, 'toplam = 55;\nquit\n')).toMatchObject({ verdict: 'Runtime Error', passed: 0 }); await works()
  })
  it('input, keyboard and pause', async () => {
    const r = await go("x = input('Sayı: ');"); expect(r.problems!.diagnostics[0].tr).toMatch(/input burada çalışmaz/)
    for (const c of ['keyboard', 'pause']) { const r = await test(short, c); expect(r.verdict).toBe('Time Limit Exceeded'); expect(r.explain).toMatch(/tuşa/) }
    await works()
  })
  it('clear all, close all, clc', async () => { const r = await go('a = 1;\nclear all; close all; clc\nb = 2;\n'); expect(r.vars.map(v => v.name)).toEqual(['b']) })
  it('the stop button', async () => {
    const e = await engine.get(), p = run(e, null, 'while true, end')
    await new Promise(r => setTimeout(r, 300)); e.stopRun()
    expect((await p).reason).toBe('durduruldu'); await works()
  })
})

describe('checking answers', () => {
  it('names the kind of mistake', async () => {
    const why = async (id: string, code: string): Promise<string | undefined> => (await test(q(id), code)).explain
    expect(await why('vek-olustur', 'olcum = [2.1; 2.4; 1.9; 2.2];')).toBe('olcum: değerler doğru ama yönü ters. Satır vektörü bekleniyordu, sütun geldi.')
    expect(await why('vek-sutun', 'v = [4 7 9];')).toMatch(/Sütun vektörü bekleniyordu, satır geldi/)
    expect(await why('vek-cift', 'cift = 0:2:n;')).toMatch(/5 eleman bekleniyordu, 6 eleman geldi/)
    expect(await why('deg-ilk', 'Sicaklik = 21;')).toMatch(/Sicaklik var/)
    expect(await why('deg-kimlik', "malzeme = 'bakir'; ozdirenc = 1.68e-8; iletken = 1;")).toMatch(/türü double/)
    expect(await why('isl-derece', 'y = sin(aci);')).toMatch(/bekleniyordu/)
    expect(await why('deg-hazir', 'clear\ntoplam = kisi * bilet;')).toMatch(/clear satırı/)
    expect(await why('bet-num2str', "disp(['Sicaklik:   ' num2str(sicaklik)])")).toMatch(/boşluk veya satır düzeni/)
  })
  it('hidden tests keep their numbers', async () => {
    const r = await test(q('deg-hazir'), 'if kisi == 4, toplam = 142; else, toplam = 80; end'), h = r.tests.find(t => t.hidden)!
    expect(r.passed).toBe(2); expect(h.verdict).toBe('Wrong Answer'); expect([h.input, h.expected, h.actual]).toEqual([undefined, undefined, undefined]); expect(JSON.stringify(r)).not.toContain('310')
  })
  it('syntax errors do not reach the tests', async () => {
    const r = await test(q('isl-ortalama'), 'ort = (a + b / 2;\n')
    expect(r).toMatchObject({ verdict: 'Syntax Error', tests: [] }); expect(r.problems!.diagnostics[0]).toMatchObject({ line: 1, column: 7, tr: 'Açılan ( kapanmamış.' })
  })
  it('if x = 3 is refused in Octave as well', async () => { const r = await go('x = 3;\nif x = 3\n  y = 1;\nend'); expect(r.problems!.diagnostics[0].tr).toMatch(/==/) })
  it('small rounding differences are accepted, rounding by hand is not', async () => {
    expect((await test(q('isl-direnc'), 'R = 1 / (1 / R1 + 1 / R2);')).verdict).toBe('Accepted')
    expect((await test(q('isl-direnc'), 'R = round(R1 * R2 / (R1 + R2) * 100) / 100;')).explain).toMatch(/yakın/)
  })
  it('figures are judged by their objects', async () => {
    const f = q('ornek-grafik'), why = async (code: string): Promise<string | undefined> => (await test(f, code)).explain
    expect(await why("t = 0:3;\nplot(t, t.^2)\nxlabel('t')\ntitle('Parabol')")).toMatch(/kesik/)
    expect(await why("t = 0:3;\nplot(t, t.^2, '--')\nxlabel('t')")).toBe('Başlık eksik.')
    expect(await why("t = 0:3;\nplot(t, t.^3, '--')\nxlabel('t')\ntitle('Parabol')")).toMatch(/y değerleri/)
    expect(await why('t = 0:3;')).toBe('Grafik çizilmedi.')
  }, 60_000)
  it('legend, limits and the axes of a subplot are read from the engine', async () => {
    const e = await engine.get(), figs = async (code: string) => (await e.run({ op: 'check', files: { 'main.m': code }, steps: [{ script: 'main', figure: true, vars: {} }], limitMs: 30_000 })).answers[0].figs as { legend: string[]; xlim: number[]; xscale: string; title: string }[]
    const [a] = await figs("semilogx([1 10 100], [1 2 3], [1 10 100], [3 2 1]); legend('bir', 'iki'); xlim([1 50]);")
    expect(a.legend).toEqual(['bir', 'iki']); expect(a.xlim).toEqual([1, 50]); expect(a.xscale).toBe('log')
    expect((await figs("subplot(1, 2, 1); plot(1:3); title('sol'); subplot(1, 2, 2); plot(3:-1:1); title('sag');")).map(x => x.title)).toEqual(['sol', 'sag'])
  })
  it('a missing value (NA in Octave) is shown as NaN', async () => { const r = await go('y = interp1([0 10], [1 2], 15);'); expect(r.vars[0].value).toBe('NaN') })
  it('the self test can leave out the picture', async () => { const x = q('ornek-grafik'); expect((await check(await engine.get(), x, x.solution!, false))).toMatchObject({ verdict: 'Accepted', image: undefined }) })
  it('a loop is not a vectorized answer', async () => { expect((await test(q('ornek-vektor'), q('ornek-vektor').code)).explain).toMatch(/döngü var/) })
  it('takes less than a second', async () => {
    await test(q('isl-hipotenus'), q('isl-hipotenus').solution!)
    const times: number[] = []
    for (let i = 0; i < 20; i++) { const t = performance.now(); expect((await test(q('isl-hipotenus'), q('isl-hipotenus').solution!)).verdict).toBe('Accepted'); times.push(performance.now() - t) }
    times.sort((a, b) => a - b); console.log(`check: median ${times[10].toFixed(0)} ms, slowest ${times[19].toFixed(0)} ms`)
    expect(times[19]).toBeLessThan(1000)
  })
})

describe.runIf(process.platform !== 'win32')('finding and starting an engine', () => {
  const dir = mkdtempSync(join(tmpdir(), 'w4u-fake-')), script = (name: string, body: string): string => { const f = join(dir, name); writeFileSync(f, '#!/bin/sh\n' + body); chmodSync(f, 0o755); return f }
  const server = resolve('engine/w4u_server.m'), root = join(dir, 'build')
  it('a path from the settings comes first, a wrong one is ignored', async () => {
    const all = await findEngines('', ''); expect(all.length).toBeGreaterThan(0)
    expect((await findEngines('', all[0].path)).some(e => e.path === all[0].path)).toBe(true); expect(await findEngines('/yok/matlab', '/yok/octave')).toEqual(all)
  })
  it('says why an engine did not start', async () => {
    const f = script('octave-cli', 'echo "License checkout failed." >&2\nexit 1\n')
    await expect(new Engine({ kind: 'octave', path: f, name: 'Octave' }, root, server).start()).rejects.toThrow(/açılmadan kapandı.*\nLicense checkout failed/)
    const slow = script('octave-cli-slow', 'sleep 30\n')
    await expect(new Engine({ kind: 'octave', path: slow, name: 'Octave' }, root, server, 400).start()).rejects.toThrow(/zamanında açılmadı/)
  })
  // There is no MATLAB here. This stand-in only takes the documented options and starts Octave behind another process, like bin\matlab.exe does.
  it('starts MATLAB with -sd and -batch and follows the process behind the starter', async () => {
    const octave = (await findEngines('', '')).find(e => e.kind === 'octave')!.path, f = script('matlab', `while [ $# -gt 0 ]; do case "$1" in -sd) cd "$2"; shift 2;; -batch) S="$2"; shift 2;; -noFigureWindows) shift;; *) echo "unknown option $1" >&2; exit 2;; esac; done\n"${octave}" --norc --quiet --eval "$S" &\nwait\n`)
    const e = new Engine({ kind: 'matlab', path: f, name: 'MATLAB R2025b' }, root, server)
    process.env.OCTAVE_HOME = join(octave, '..', '..')
    await e.start()
    expect((await run(e, null, 'x = 2;')).vars[0].value).toBe('2')
    const stuck = await e.run({ op: 'run', files: { 'main.m': 'while true, end' }, steps: [{ script: 'main' }], limitMs: 400 })
    expect(stuck.stopped).toBe('time'); expect(e.alive).toBe(false)
    await e.start(); expect((await run(e, null, 'x = 3;')).vars[0].value).toBe('3'); e.stopNow()
  }, 30_000)
})

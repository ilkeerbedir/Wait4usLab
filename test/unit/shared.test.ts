import { describe, expect, it } from 'vitest'
import { mkdtempSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { Db, dayKey } from '../../src/main/db'
import { clean } from '../../src/judge/engine'
import { compareFigure, compareValue, explainMismatch, sameOutput, short, valueText, type Axes } from '@shared/compare'
import { toDiagnostic, translate, type EngineError } from '@shared/diagnostics'
import { assignedNames, blocks, conditionProblem, indent, lex, lexLine, shapeProblem, START, usedNames } from '@shared/lexer'
import { parsePack } from '@shared/schema'
import { contestSolved, type Value } from '@shared/types'

const types = (line: string): string => lexLine(line, START).tokens.map(t => `${t.text}:${t.type}`).join(' ')
describe('lexer', () => {
  it('tells transpose from text', () => {
    expect(types("a' * b'")).toBe("a:identifier ':delimiter *:delimiter b:identifier ':delimiter")
    expect(types("[1 2]'")).toMatch(/\]:delimiter ':delimiter$/)
    expect(types("x(3)'; y{1}'")).not.toContain('string')
    expect(types("x.'")).toBe("x:identifier .':delimiter")
    expect(types("x''")).toBe("x:identifier ':delimiter ':delimiter")
    expect(types("s = 'it''s'")).toBe("s:identifier =:delimiter 'it''s':string")
    expect(types("[a 'b']")).toContain("'b':string"); expect(types("[a' b']")).not.toContain('string'); expect(types("{x, 'y'}")).toContain("'y':string")
    expect(types("disp('a')")).toContain("'a':string"); expect(types("title 'x y'")).toContain("'x y':string"); expect(types("y = a ';")).not.toContain('string')
    expect(types("case 'x'")).toBe("case:keyword 'x':string"); expect(types("2'")).toBe("2:number ':delimiter")
  })
  it('comments, blocks of comments and continued lines', () => {
    expect(types("x = 1; % 'a'")).toMatch(/% 'a':comment$/); expect(types("fprintf('%d', 3)")).toContain("'%d':string")
    expect(lex("%{\nx = 1;\n%{\ny\n%}\nz\n%}\nw = 2;").map(t => t.text)).toEqual(['w', '=', '2', ';'])
    expect(lex('a = [1 ... not\n 2];\nb = 3;').map(t => t.text).join(' ')).toBe('a = [ 1 2 ] ; b = 3 ;')
    expect(lexLine("x = [1 2", START).state.stack).toBe('['); expect(lexLine('x = 1 + ...', START).state.more).toBe(true)
  })
  it('numbers and element operators', () => {
    expect(types('3.*x')).toBe('3:number .*:delimiter x:identifier'); expect(types('1.5e-3+.5')).toBe('1.5e-3:number +:delimiter .5:number'); expect(types("3.^2")).toBe('3:number .^:delimiter 2:number'); expect(types('4i')).toBe('4i:number')
  })
  it('end closes blocks, but inside brackets it is an index', () => {
    const code = "for k = 1:3\n  if v(end) > 2, x = 1; end\nend\nw = v(end);\n"
    expect(blocks(code)).toEqual({ closed: [{ word: 'if', line: 2, end: 2 }, { word: 'for', line: 1, end: 3 }], open: [], extra: [] })
    expect(blocks('while true\n x = 1;').open[0].line).toBe(1); expect(blocks('x = 1;\nend').extra).toEqual([2])
    expect(blocks("% if\ns = 'for';").open).toEqual([])
  })
  it('finds variables and used names', () => {
    expect(assignedNames("a = 1; b(3) = 2;\n[c, ~, d] = f(x);\nfor k = 1:3, s.t = k; end\nif a == 2\n  e = 1;\nend\n% z = 1")).toEqual(['a', 'b', 'c', 'd', 'k', 's', 'e'])
    expect([...usedNames("x = sum(v); % mean\ns = 'max';")]).toEqual(['x', 'sum', 'v', 's'])
  })
  it('names mistakes of shape', () => {
    expect(shapeProblem("x = 1;\ny = (2 + 3;\n")).toMatchObject({ line: 2, tr: 'Açılan ( kapanmamış.' }); expect(shapeProblem("a = [1 2;\n3 4];\n")).toBeNull()
    expect(shapeProblem("disp('a)\n")!.tr).toMatch(/Tırnak/); expect(shapeProblem('x = “a”;')!.tr).toMatch(/Eğik tırnak/); expect(shapeProblem('sıra = 1;')!.tr).toMatch(/Türkçe harf/)
    expect(shapeProblem('if x\n for k = 1:3\n end\n')).toMatchObject({ line: 1 })
    expect(conditionProblem('if x = 3\nend')).toMatchObject({ line: 1, column: 6 }); expect(conditionProblem('if x == 3, y = 1; end')).toBeNull(); expect(conditionProblem('while any(v == 2) && ~a\nend')).toBeNull()
  })
  it('sets the indentation', () => {
    const code = "for k = 1:3\nif k > 1\nx = k;\nelse\nx = 0;\nend\nend\nswitch x\ncase 1\ny = 1;\notherwise\ny = [1 2\n3 4];\nend\nz = 1;"
    const right = "for k = 1:3\n    if k > 1\n        x = k;\n    else\n        x = 0;\n    end\nend\nswitch x\n    case 1\n        y = 1;\n    otherwise\n        y = [1 2\n            3 4];\nend\nz = 1;"
    expect(indent(code, 4)).toBe(right); expect(indent(right, 4)).toBe(right)
    expect(indent('function y = f(x)\ny = x;\nend', 2)).toBe('function y = f(x)\n  y = x;\nend'); expect(indent('function y = f(x)\ny = x;', 2)).toBe('function y = f(x)\ny = x;')
  })
})

const D = (s: number[], v: any[], c = 'double', i?: number[]): Value => ({ c, s, v, ...(i ? { i } : {}) })
describe('comparing values', () => {
  const why = (a: Value | null, b: Value, open = true): string | undefined => compareValue('x', a, b, undefined, open).why
  it('tolerance, NaN and Inf', () => {
    expect(compareValue('x', D([1, 1], [0.1 + 0.2]), D([1, 1], [0.3])).ok).toBe(true)
    expect(compareValue('x', D([1, 1], [1000.0005]), D([1, 1], [1000])).ok).toBe(true); expect(compareValue('x', D([1, 1], [1000.002]), D([1, 1], [1000])).ok).toBe(false)
    expect(compareValue('x', D([1, 1], [1e-10]), D([1, 1], [0])).ok).toBe(true); expect(compareValue('x', D([1, 1], [1.01]), D([1, 1], [1]), { rel: 0.02, abs: 0 }).ok).toBe(true)
    expect(compareValue('x', D([1, 2], ['NaN', 'Inf']), D([1, 2], ['NaN', 'Inf'])).ok).toBe(true); expect(compareValue('x', D([1, 1], ['Inf']), D([1, 1], ['-Inf'])).ok).toBe(false)
    expect(why(D([1, 1], ['NaN']), D([1, 1], [3]))).toMatch(/NaN/)
  })
  it('direction, size, type and sign', () => {
    expect(why(D([3, 1], [1, 2, 3]), D([1, 3], [1, 2, 3]))).toMatch(/Satır vektörü bekleniyordu, sütun geldi/)
    expect(why(D([2, 3], [1, 2, 3, 4, 5, 6]), D([3, 2], [1, 3, 5, 2, 4, 6]))).toMatch(/satırlarla sütunlar/)
    expect(why(D([1, 2], [1, 2]), D([1, 3], [1, 2, 3]))).toMatch(/3 eleman bekleniyordu, 2 eleman geldi/); expect(why(D([2, 2], [1, 2, 3, 4]), D([1, 1], [1]))).toMatch(/Tek bir değer bekleniyordu/)
    expect(why(D([1, 1], [1]), D([1, 1], [1], 'logical'))).toMatch(/türü double/); expect(why(D([1, 1], [-4]), D([1, 1], [4]))).toMatch(/işareti ters/)
    expect(why(null, D([1, 1], [1]))).toMatch(/oluşmadı/); expect(why(D([1, 3], [1, 9, 3]), D([1, 3], [1, 2, 3]))).toMatch(/2\. elemanda/)
    expect(why(D([1, 1], [9]), D([1, 1], [2]), false)).not.toMatch(/9|2 /)
  })
  it('complex numbers, texts, cells and structs', () => {
    expect(compareValue('z', D([1, 1], [3], 'double', [4]), D([1, 1], [3], 'double', [4])).ok).toBe(true); expect(compareValue('z', D([1, 1], [3], 'double', [-4]), D([1, 1], [3], 'double', [4])).ok).toBe(false)
    expect(why(D([1, 1], [3]), D([1, 1], [3], 'double', [4]))).toMatch(/karmaşık/)
    expect(compareValue('s', { c: 'string', s: [1, 1], v: ['abc'] }, { c: 'char', s: [1, 3], v: ['abc'] }).ok).toBe(true) // "abc" in MATLAB
    expect(why({ c: 'char', s: [1, 3], v: ['Abc'] }, { c: 'char', s: [1, 3], v: ['abc'] })).toMatch(/büyük\/küçük/); expect(why(D([1, 1], [3]), { c: 'char', s: [1, 1], v: ['3'] })).toMatch(/tür farklı/)
    const cell = (x: number): Value => ({ c: 'cell', s: [1, 2], v: [D([1, 1], [1]), D([1, 1], [x])] }), rec = (o: object): Value => ({ c: 'struct', s: [1, 1], v: [o] })
    expect(why(cell(3), cell(2))).toMatch(/x\{2\}/); expect(why(rec({ a: D([1, 1], [1]) }), rec({ b: D([1, 1], [1]) }))).toMatch(/b alanı yok/)
  })
  it('values as text', () => {
    expect([valueText(D([1, 3], [1, 2.5, 'NaN'])), valueText(D([2, 1], [1, 2])), valueText(D([2, 2], [1, 3, 2, 4])), valueText(D([0, 0], [])), valueText(D([1, 1], [1], 'logical')), valueText(D([1, 1], [1], 'double', [-2]))]).toEqual(['[1 2.5 NaN]', '[1; 2]', '[1 2; 3 4]', '[]', 'true', '1 - 2i'])
    expect([short(Math.PI), short(1.68e-8), short(123456789), short(1e12), short(-0.5)]).toEqual(['3.1416', '1.68e-08', '123456789', '1e+12', '-0.5']); expect(valueText({ c: 'double', s: [1, 5000], big: true })).toBe('1x5000 double')
  })
  it('figures', () => {
    const ax: Axes = { figure: 1, title: 'A', xlabel: 't', ylabel: '', zlabel: '', grid: true, items: [{ type: 'line', x: D([1, 2], [0, 1]), y: D([1, 2], [2, 3]), linestyle: '--', marker: 'none' }] }
    const data = [{ x: D([2, 1], [0, 1]), y: D([1, 2], [2, 3]) }]
    expect(compareFigure([ax], { title: 'A', grid: true, items: [{ x: 'x', y: 'y', style: '--' }] }, data).ok).toBe(true)
    expect(compareFigure([ax], { ylabel: 'V' }, []).why).toBe('Dikey eksenin adı eksik.'); expect(compareFigure([ax], { items: [{ style: '-' }] }, data).why).toMatch(/düz/); expect(compareFigure([], {}, []).why).toMatch(/çizilmedi/)
  })
  it('figures: legend, limits, scale, color and several axes', () => {
    const line = (y: number[], more = {}) => ({ type: 'line', x: { c: 'double', s: [1, 3], v: [1, 2, 3] }, y: { c: 'double', s: [1, 3], v: y }, linestyle: '-', marker: 'none', color: [1, 0, 0], width: 2, ...more })
    const ax = (more = {}) => ({ title: '', xlabel: '', ylabel: '', zlabel: '', grid: false, legend: ['a', 'b'], xlim: [0, 4], ylim: [-1, 1], xscale: 'log', yscale: 'linear', items: [line([1, 2, 3]), line([3, 2, 1])], ...more })
    const want = (y: number[]) => ({ y: { c: 'double', s: [1, 3], v: y } }), both = [want([1, 2, 3]), want([3, 2, 1])], items = [{ y: 'a' }, { y: 'b' }]
    const go = (a: unknown[], spec: object, data = both) => compareFigure(a as never, spec as never, data as never) as { ok: boolean; why?: string }
    expect(go([ax()], { legend: ['a', 'b'], xlim: [0, 4], ylim: [-1, 1], xscale: 'log', items: [{ y: 'a', color: 'r', width: 2 }, { y: 'b' }] }).ok).toBe(true)
    expect(go([ax()], { legend: ['b', 'a'], items }).why).toMatch(/Açıklama kutusunda "a", "b" yazıyor/)
    expect(go([ax({ legend: [] })], { legend: ['a', 'b'], items }).why).toMatch(/Açıklama kutusu \(legend\) yok/)
    expect(go([ax()], { xlim: [0, 5], items }).why).toMatch(/Yatay eksenin sınırları 0 ile 5/)
    expect(go([ax()], { yscale: 'log', items }).why).toMatch(/Dikey eksen logaritmik/)
    expect(go([ax()], { items: [{ y: 'a', color: 'b' }, { y: 'b' }] }).why).toMatch(/renk mavi/)
    const panels = [{ items: [{ y: 'a' }] }, { items: [{ y: 'b' }] }], one = (y: number[]) => ax({ items: [line(y)] })
    expect(go([one([1, 2, 3]), one([3, 2, 1])], { panels }).ok).toBe(true)
    expect(go([one([3, 2, 1]), one([1, 2, 3])], { panels }).why).toMatch(/^1\. alan/)
    expect(go([ax()], { panels }).why).toMatch(/2 ayrı grafik alanı/)
  })
  it('text on the screen', () => {
    expect(sameOutput('a \r\nb\n\n', 'a\nb')).toBe(true); expect(sameOutput('a\n b', 'a\nb')).toBe(false)
    expect(explainMismatch('', '5')).toMatch(/hiçbir şey/); expect(explainMismatch('a  b', 'a b')).toMatch(/boşluk veya/); expect(explainMismatch('merhaba', 'Merhaba')).toMatch(/büyük\/küçük/); expect(explainMismatch('x = 3\nHiz: 5', 'Hiz: 5')).toMatch(/fazladan/); expect(explainMismatch('9', '30')).toBeNull()
  })
})

describe('messages of the engines', () => {
  const e = (message: string, line = 1, id = ''): EngineError => ({ id, message, stack: [{ file: 'main', line, column: -1 }, { file: 'w4u_server', line: 9, column: 1 }] })
  // the wording of MATLAB, taken from its documentation and from MATLAB Answers, because there is no MATLAB to try it here
  it.each([
    ["Unrecognized function or variable 'x'.", /^x tanımlı değil/], ["Undefined function or variable 'x'.", /^x tanımlı değil/], ["Undefined function 'fy' for input arguments of type 'double'.", /^fy tanımlı değil/],
    ['Arrays have incompatible sizes for this operation.', /Boyutlar uyuşmuyor/], ['Matrix dimensions must agree.', /Boyutlar uyuşmuyor/],
    ['Incorrect dimensions for matrix multiplication. Check that the number of columns in the first matrix matches the number of rows in the second matrix. To operate on each element of the matrix individually, use TIMES (.*) for elementwise multiplication.', /\.\* kullanılır/],
    ['Dimensions of arrays being concatenated are not consistent.', /Köşeli parantez/], ['Unable to perform assignment because the left and right sides have a different number of elements.', /iki yanındaki/],
    ['Index exceeds the number of array elements. Index must not exceed 3.', /sınırını aştın/], ['Index exceeds the number of array elements (3).', /sınırını aştın/], ['Index in position 2 exceeds array bounds. Index must not exceed 4.', /2\. indeks en fazla 4/], ['Index in position 1 exceeds array bounds (must not exceed 10).', /1\. indeks en fazla 10/],
    ['Array indices must be positive integers or logical values.', /1’den başlanır/], ['Not enough input arguments.', /eksik/], ['Too many input arguments.', /çok değer/], ['Matrix must be square.', /kare/],
    ['Support for user input is required, which is not available on this platform.', /input burada/], ['Unrecognized field name "b".', /alan/], ['Output argument "y" (and possibly others) not assigned a value in the execution with "f" function.', /Çıktı değişkenine/],
    ["Operator '+' is not supported for operands of type 'cell'.", /\+ işlemi cell türüyle/], ['Illegal use of reserved keyword "end".', /^end burada olamaz/]
  ])('%s', (m, want) => { expect(translate(m)).toMatch(want) })
  it('reads the place from a syntax error of MATLAB', () => {
    const m = 'File: C:\\Users\\İlker\\AppData\\Roaming\\Wait4usLab\\build\\jobs\\1\\main.m Line: 2 Column: 7\nInvalid expression. Check for missing multiplication operator, missing or unbalanced delimiters, or other syntax error.'
    expect(toDiagnostic(e(m), 'x = 1;\ny = 3 x;\n', 'main')).toMatchObject({ line: 2, column: 7, message: expect.stringMatching(/^Invalid expression/) })
    expect(toDiagnostic(e('Error: File: main.m Line: 1 Column: 1\nAt least one END is missing. The statement beginning here does not have a matching end.'), 'for k = 1:3\nx = k;\n', 'main')).toMatchObject({ line: 1, tr: expect.stringMatching(/for için end eksik/) })
  })
  it('points at the name and knows similar ones', () => {
    expect(toDiagnostic(e("Unrecognized function or variable 'akim'.", 2), 'Akim = 1;\nguc = 2 * akim;', 'main')).toMatchObject({ line: 2, column: 11, tr: expect.stringMatching(/Akim var/) })
    expect(toDiagnostic(e("Unrecognized function or variable 'r'.", 2), 'clear; clc\na = r;', 'main', ['r']).tr).toMatch(/clear satırı/)
  })
  it('removes what belongs to the window of the engine', () => {
    expect(clean('[\bWarning: a]\b\r\n<a href="matlab:doc x">x</a>\x07\tb')).toBe('[Warning: a]\nx\tb')
  })
})

describe('question packs', () => {
  it('a broken pack is rejected with a readable reason', () => {
    expect(parsePack('{')).toHaveProperty('error'); expect(parsePack(readFileSync('docs/ornek-paket.json', 'utf8'))).toHaveProperty('pack')
    const bad = (q: object): string => JSON.stringify(parsePack(JSON.stringify({ id: 'x', title: 'x', topics: [{ id: 'vektorler', questions: [{ id: 'q', title: 't', difficulty: 'Kolay', body: 'b', why: 'w', code: '', hints: ['h'], ...q }] }] })))
    expect(bad({ type: 'mcq' })).toMatch(/options gerekir/); expect(bad({ type: 'function', tests: [{ vars: { y: '1' } }] })).toMatch(/func/); expect(bad({ type: 'script', tests: [{}] })).toMatch(/vars, out ya da figure/); expect(bad({ type: 'plot', tests: [{ out: 'x' }] })).toMatch(/figure gerekir/)
    expect(bad({ type: 'script', tests: [{ out: 'x' }], targets: [{ site: 'MATLAB Cody', name: 'a', level: 'b', url: 'https://example.com/' }] })).toMatch(/Cody/)
  })
})

describe('database', () => {
  const file = (): string => join(mkdtempSync(join(tmpdir(), 'w4u-db-')), 'a.db'), fresh = (): Db => new Db(file())
  it('schedules reviews after wrong answers and hints, not after syntax errors', () => {
    const d = fresh()
    expect(d.attempt('a', 't', 'Syntax Error', 0, null)).toMatchObject({ wrong: 0, due: null, lastVerdict: 'Syntax Error' })
    expect(d.attempt('a', 't', 'Accepted', 1, null)).toMatchObject({ firstTry: true, due: null })
    d.attempt('b', 't', 'Wrong Answer', 1, null)
    expect(d.attempt('b', 't', 'Accepted', 1, null)).toMatchObject({ firstTry: false, wrong: 1, due: dayKey(new Date(), 1) })
    d.useHint('c', 1)
    expect(d.attempt('c', 't', 'Accepted', 1, null)).toMatchObject({ firstTry: false, due: dayKey(new Date(), 1) })
  })
  it('counts study time per day and per question', () => {
    const d = fresh(); d.addStudy(60, 'a'); d.addStudy(30, null); d.attempt('a', 't', 'Accepted', 1, null)
    expect(d.stats(new Set(['a']))).toMatchObject({ todaySeconds: 90, weekSeconds: 90, averageSolveSeconds: 60, attempts: 1, accepted: 1, firstTry: 1 })
  })
  it('contest: counts solved questions, ends by itself, no counting after the end', () => {
    const d = fresh(); d.startContest(60, ['a', 'b'])
    d.contestAttempt('a', 'Wrong Answer'); d.contestAttempt('a', 'Syntax Error'); d.contestAttempt('a', 'Accepted'); d.contestAttempt('b', 'Wrong Answer')
    expect(contestSolved(d.contests()[0])).toBe(1); expect(d.contests()[0].entries.map(e => e.wrong)).toEqual([1, 1])
    d.contestAttempt('b', 'Accepted')
    expect(d.activeContest()).toBeNull(); expect(contestSolved(d.contests()[0])).toBe(2)
  })
  it('progress is still there when the file is opened again', () => {
    const f = file(), a = new Db(f); a.attempt('q', 't', 'Accepted', 1, null); a.saveDraft('main', 'q', 'x = 1;'); a.setSettings({ fontSize: 19 }); a.close()
    const b = new Db(f); expect([!!b.state('q').solvedAt, b.draft('main', 'q'), b.settings().fontSize]).toEqual([true, 'x = 1;', 19])
  })
  it('export and import carry everything over, a bad file changes nothing', () => {
    const a = fresh(); a.saveDraft('main', 'q', 'x = 1;'); a.saveNote('q', 'not'); a.toggleBookmark('q'); a.setSettings({ fontSize: 19, matlabPath: 'A' }); a.startContest(30, ['q'])
    const b = fresh(); b.setSettings({ matlabPath: 'B' }); b.saveNote('eski', 'x')
    expect(b.importJson('{}')).toMatch(/yedeği değil/); expect(b.importJson('x')).toMatch(/JSON/); expect(b.note('eski')).toBe('x')
    expect(b.importJson(JSON.stringify({ ...JSON.parse(a.exportJson()), app: 'Wait4usICPC' }))).toMatch(/yedeği değil/)
    expect(b.importJson(JSON.stringify({ ...JSON.parse(a.exportJson()), tables: { notes: [{ question: null, body: null }] } }))).toMatch(/değiştirilmedi/); expect(b.note('eski')).toBe('x')
    expect(b.importJson(a.exportJson())).toBeNull()
    expect([b.draft('main', 'q'), b.note('q'), b.note('eski'), b.state('q').bookmarked, b.settings().fontSize, b.settings().matlabPath, b.contests().length]).toEqual(['x = 1;', 'not', '', true, 19, 'B', 1])
  })
})

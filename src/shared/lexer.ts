// Reads MATLAB code line by line. The editor uses it for colors, folding and completion, the judge for its checks.
import { FUNCTION_NAMES } from './functions'

export type TokenType = 'comment' | 'string' | 'number' | 'keyword' | 'function' | 'object' | 'identifier' | 'delimiter'
export interface Token { start: number; end: number; text: string; type: TokenType; /** a quote that is never closed */ open?: boolean }
/** What one line hands over to the next: depth of %{ %} comments, open brackets, and whether the line ended with ... */
export interface LineState { block: number; stack: string; more: boolean }
export const START: LineState = { block: 0, stack: '', more: false }

export const KEYWORDS = new Set(['if', 'elseif', 'else', 'end', 'for', 'parfor', 'while', 'switch', 'case', 'otherwise', 'break', 'continue', 'return', 'function', 'try', 'catch', 'global', 'persistent', 'classdef'])
const CONSTANTS = new Set(['pi', 'inf', 'Inf', 'nan', 'NaN', 'eps', 'true', 'false', 'ans', 'realmax', 'realmin'])
const OPERATORS = ['==', '~=', '<=', '>=', '&&', '||', ".'", '.*', './', '.\\', '.^']
const NUMBER = /(?:0[xX][0-9a-fA-F]+|(?:\d+(?:\.(?![*/\\^'])\d*)?|\.\d+)(?:[eEdD][+-]?\d+)?[ij]?)/y
const NAME = /[A-Za-z_]\w*/y

export function lexLine(line: string, before: LineState): { tokens: Token[]; state: LineState } {
  const tokens: Token[] = [], trimmed = line.trim(), add = (start: number, end: number, type: TokenType, open?: boolean): void => { tokens.push({ start, end, text: line.slice(start, end), type, ...(open ? { open } : {}) }) }
  if (before.block || trimmed === '%{') {
    const block = before.block + (trimmed === '%{' ? 1 : trimmed === '%}' ? -1 : 0)
    if (line) add(0, line.length, 'comment')
    return { tokens, state: { ...before, block } }
  }
  // a line break ends whatever stands in ( ), only [ ] and { } go on without ...
  let stack = before.more || !before.stack.includes('(') ? before.stack : before.stack.slice(0, before.stack.indexOf('(')), more = false
  let i = 0, first = !before.more && !stack
  while (i < line.length) {
    const c = line[i], last = tokens.at(-1)
    if (/\s/.test(c)) { i++; continue }
    if (c === '%') { add(i, line.length, 'comment'); break }
    if (line.startsWith('...', i)) { add(i, line.length, 'comment'); more = true; break }
    const gap = !last || last.end < i, value = !!last && !last.open && (last.type === 'number' || last.type === 'identifier' || last.type === 'object' || last.type === 'function' || /^([)\]}]|\.?')$/.test(last.text) || (last.type === 'string' && !gap))
    NUMBER.lastIndex = NAME.lastIndex = i
    if (/\d/.test(c) || (c === '.' && /\d/.test(line[i + 1] ?? '') && !(value && !gap))) {
      const end = NUMBER.test(line) ? NUMBER.lastIndex : i + 1
      add(i, end, 'number'); i = end; first = false; continue
    }
    if (NAME.test(line)) {
      const end = NAME.lastIndex, text = line.slice(i, end), field = last?.text === '.' && !gap
      add(i, end, field ? 'identifier' : KEYWORDS.has(text) ? (text === 'end' && stack ? 'object' : 'keyword') : CONSTANTS.has(text) ? 'object' : FUNCTION_NAMES.has(text) ? 'function' : 'identifier')
      i = end
      // "hold on" and "title 'x'": a name at the start of a statement, then a space
      if (first && !stack && /^\s+'/.test(line.slice(end)) && tokens.at(-1)!.type !== 'keyword') { const q = line.indexOf("'", end), e = closing(line, q, "'"); add(q, e < 0 ? line.length : e, 'string', e < 0); i = e < 0 ? line.length : e }
      first = false; continue
    }
    if (c === "'" && value && (!gap || !/[[{]$/.test(stack))) { add(i, i + 1, 'delimiter'); i++; continue }
    if (c === "'" || c === '"') {
      const e = closing(line, i, c)
      add(i, e < 0 ? line.length : e, 'string', e < 0); i = e < 0 ? line.length : e; first = false; continue
    }
    if ('([{'.includes(c)) stack += c
    else if (')]}'.includes(c)) stack = stack.slice(0, -1)
    const op = OPERATORS.find(o => line.startsWith(o, i)) ?? c
    add(i, i + op.length, 'delimiter'); i += op.length
    first = !stack && (op === ';' || op === ',')
  }
  return { tokens, state: { block: 0, stack, more } }
}
/** The place after the closing quote, -1 when there is none. A doubled quote belongs to the text. */
function closing(line: string, from: number, quote: string): number {
  for (let i = from + 1; i < line.length; i++) if (line[i] === quote) { if (line[i + 1] === quote) i++; else return i + 1 }
  return -1
}

export interface CodeToken extends Token { line: number; depth: number }
/** All tokens of a program. Comments are left out, `depth` counts the brackets around a token. */
export function lex(code: string): CodeToken[] {
  const out: CodeToken[] = []
  let state = START
  code.split('\n').forEach((l, n) => {
    const r = lexLine(l.replace(/\r$/, ''), state)
    let depth = state.stack.length
    for (const t of r.tokens) {
      if (/^[)\]}]$/.test(t.text) && t.type === 'delimiter') depth = Math.max(0, depth - 1)
      if (t.type !== 'comment') out.push({ ...t, line: n + 1, depth })
      if (/^[([{]$/.test(t.text) && t.type === 'delimiter') depth++
    }
    state = r.state
  })
  return out
}

const OPENERS = new Set(['if', 'for', 'parfor', 'while', 'switch', 'try'])
export interface Block { word: string; line: number; end: number }
/** Blocks and their end. `open` are blocks without an end, `extra` the lines of ends that close nothing. */
export function blocks(code: string): { closed: Block[]; open: Block[]; extra: number[] } {
  const stack: Block[] = [], closed: Block[] = [], extra: number[] = []
  for (const t of lex(code)) {
    if (t.type !== 'keyword') continue
    if (OPENERS.has(t.text) || t.text === 'function') stack.push({ word: t.text, line: t.line, end: 0 })
    else if (t.text === 'end') { const b = stack.pop(); if (b) closed.push({ ...b, end: t.line }); else extra.push(t.line) }
  }
  // a function may leave out its end when no other block is open
  return { closed, open: stack.filter(b => b.word !== 'function'), extra }
}

/** Mistakes in the shape of the code that the engines only call "syntax error". */
export function shapeProblem(code: string): { line: number; column: number; tr: string } | null {
  let state = START, at: { line: number; column: number; text: string } | null = null
  const lines = code.split('\n')
  for (const [n, l] of lines.entries()) {
    const r = lexLine(l.replace(/\r$/, ''), state), bad = r.tokens.find(t => t.open)
    if (bad) return { line: n + 1, column: bad.start + 1, tr: 'Tırnak açılmış ama aynı satırda kapanmamış.' }
    const odd = r.tokens.find(t => t.type === 'delimiter' && /[^\x00-\x7f]/.test(t.text))
    if (odd) return { line: n + 1, column: odd.start + 1, tr: /[‘’“”]/.test(odd.text) ? 'Eğik tırnak MATLAB’da çalışmaz. Düz tek tırnak kullan.' : `Adlarda ve işlemlerde ${odd.text} karakteri kullanılamaz. Değişken adları Türkçe harf içeremez.` }
    if (/\(/.test(r.state.stack) && !r.state.more) return { line: n + 1, column: r.tokens.findLast(t => t.text === '(')!.start + 1, tr: 'Açılan ( kapanmamış.' }
    if (r.state.stack && !state.stack) { const t = r.tokens.findLast(t => /^[[{]$/.test(t.text))!; at = { line: n + 1, column: t.start + 1, text: t.text } }
    if (!r.state.stack) at = null
    state = r.state
  }
  if (at) return { line: at.line, column: at.column, tr: `Açılan ${at.text} kapanmamış.` }
  const b = blocks(code), o = b.open.at(-1)
  if (o) return { line: o.line, column: 1, tr: `${o.line}. satırdaki ${o.word} için end eksik. Her if, for, while ve switch bir end ile kapanır.` }
  if (b.extra.length) return { line: b.extra[0], column: 1, tr: 'Bu end hiçbir bloğu kapatmıyor, fazladan yazılmış.' }
  return null
}

/** `if x = 3`: MATLAB refuses it, Octave quietly gives x a new value. */
export function conditionProblem(code: string): { line: number; column: number; tr: string } | null {
  const t = lex(code)
  for (const [i, x] of t.entries()) {
    if (x.type !== 'keyword' || !['if', 'elseif', 'while'].includes(x.text)) continue
    for (let k = i + 1; k < t.length && t[k].line === x.line && !(t[k].depth === 0 && /^[,;]$/.test(t[k].text)); k++) {
      if (t[k].text === '=' && t[k].type === 'delimiter') return { line: x.line, column: t[k].start + 1, tr: '= değer atar, karşılaştırmak için == yaz.' }
    }
  }
  return null
}

/** Names that appear in the code, without comments and texts. */
export const usedNames = (code: string): Set<string> => new Set(lex(code).filter(t => t.type === 'identifier' || t.type === 'function' || t.type === 'keyword' || t.type === 'object').map(t => t.text))

/** Variables that get a value somewhere in the code, in the order of their first appearance. */
export function assignedNames(code: string): string[] {
  const out = new Set<string>(), t = lex(code), name = (x?: CodeToken): boolean => !!x && (x.type === 'identifier' || x.type === 'function')
  let start = 0
  for (const [i, x] of t.entries()) {
    if (i && !x.depth && x.line !== t[i - 1].line) start = i
    if (x.depth || x.type !== 'delimiter') continue
    if (x.text === ';' || x.text === ',') start = i + 1
    if (x.text !== '=') continue
    const left = t.slice(start, i)
    if (left[0]?.text === '[') { for (const [k, y] of left.entries()) if (y.depth === 1 && name(y) && left[k - 1]?.text !== '.') out.add(y.text) }
    else { const y = left[0]?.text === 'for' ? left.find(name) : left[0]; if (name(y)) out.add(y!.text) }
  }
  return [...out]
}

/** Sets the indentation from the blocks, everything else in a line stays as it is. */
export function indent(code: string, size: number): string {
  const levels: string[] = [], opens = (w: string): boolean => OPENERS.has(w) || (w === 'function' && ended)
  const all = lex(code).filter(t => t.type === 'keyword'), ended = all.filter(t => t.text === 'end').length >= all.filter(t => OPENERS.has(t.text) || t.text === 'function').length
  let state = START
  return code.split('\n').map(l => {
    const r = lexLine(l, state), inside = state.block > 0, goesOn = state.more || !!state.stack
    const words = r.tokens.filter(t => t.type === 'keyword').map(t => t.text), head = words[0] === r.tokens[0]?.text ? words[0] : ''
    let level = levels.length
    if (head === 'end' || head === 'else' || head === 'elseif' || head === 'catch') level--
    if (levels.at(-1) === 'case' && (head === 'case' || head === 'otherwise')) level--
    if (levels.at(-1) === 'case' && head === 'end') level--
    for (const w of words) {
      if (opens(w)) levels.push(w)
      else if (w === 'case' || w === 'otherwise') { if (levels.at(-1) === 'case') levels.pop(); levels.push('case') }
      else if (w === 'end') { if (levels.at(-1) === 'case') levels.pop(); levels.pop() }
    }
    state = r.state
    if (inside || r.state.block) return l.trimEnd()
    const text = l.trim()
    return text && ' '.repeat(Math.max(0, level + (goesOn ? 1 : 0)) * size) + text
  }).join('\n')
}

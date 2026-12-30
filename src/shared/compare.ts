import type { FigureSpec, Tolerance, Value } from './types'

/** Ignores line ending style and trailing whitespace. */
export const normalize = (s: string): string =>
  s.replace(/\r\n?/g, '\n').split('\n').map(l => l.trimEnd()).join('\n').replace(/\n+$/, '')
export const sameOutput = (actual: string, expected: string): boolean => normalize(actual) === normalize(expected)
/** MATLAB and Octave put different numbers of spaces between columns and different empty lines between results. */
export const squeeze = (s: string): string => s.replace(/\s+/g, ' ').trim()

/** Describes how the text on the screen is wrong. Points at a place to look, never at the solution. */
export function explainMismatch(actual: string, expected: string): string | null {
  const a = normalize(actual), e = normalize(expected), bare = (s: string): string => s.replace(/\s+/g, '')
  if (!a.trim()) return 'Kodun ekrana hiçbir şey yazmadı. Sonucu disp ya da fprintf ile yazdırıyor musun?'
  if (bare(a) === bare(e)) return 'Yazılanlar doğru, ama boşluk veya satır düzeni farklı. Çıktıyı soruyla karşılaştır.'
  if (bare(a).toLocaleLowerCase('tr') === bare(e).toLocaleLowerCase('tr')) return 'Yalnızca büyük/küçük harf farkı var.'
  if (a.replaceAll('\\n', '') !== a) return 'Ekranda \\n yazısı görünüyor. Alt satıra geçmesi için metin fprintf’in ilk değeri olmalı.'
  if (e.length > 0 && a.includes(e)) return 'Doğru metin çıktının içinde var, ama yanında fazladan yazı çıkıyor. Noktalı virgülü unutulmuş bir satır olabilir.'
  const al = a.split('\n').length, el = e.split('\n').length
  if (al !== el) return `Beklenen çıktı ${el} satır, seninki ${al} satır.`
  return null
}

// --- values ---
export const DEFAULT_TOLERANCE: Tolerance = { rel: 1e-6, abs: 1e-9 }
const INTEGER = /^u?int(8|16|32|64)$/
export const TYPE_TR: Record<string, string> = { double: 'double (sayı)', single: 'single', logical: 'logical (doğru/yanlış)', char: 'char (metin)', cell: 'cell', struct: 'struct', function_handle: 'fonksiyon tutamacı' }
const num = (x: number | string): number => (x === 'Inf' ? Infinity : x === '-Inf' ? -Infinity : x === 'NaN' ? NaN : Number(x))
const count = (s: number[]): number => s.reduce((a, b) => a * b, 1)
/** In MATLAB "abc" is a string, in Octave it is a char array. One text counts as the same value in both. */
const asText = (v: Value): Value => (v.c === 'string' && count(v.s) === 1 ? { c: 'char', s: [v.v![0] ? 1 : 0, v.v![0].length], v: v.v![0] ? v.v : [] } : v)

const near = (a: number, b: number, t: Tolerance): boolean => a === b || (Number.isNaN(a) && Number.isNaN(b)) || (Number.isFinite(a) && Number.isFinite(b) && Math.abs(a - b) <= Math.max(t.abs, t.rel * Math.abs(b)))
function sameNumbers(a: Value, b: Value, t: Tolerance): number {
  for (let k = 0; k < b.v!.length; k++) {
    const x = num(a.v![k]), y = num(b.v![k]), xi = num(a.i?.[k] ?? 0), yi = num(b.i?.[k] ?? 0)
    if (!a.i && !b.i) { if (!near(x, y, t)) return k; continue }
    if (!(Math.hypot(x - y, xi - yi) <= Math.max(t.abs, t.rel * Math.hypot(y, yi))) && !(near(x, y, t) && near(xi, yi, t))) return k
  }
  return -1
}
const flip = (v: Value): Value => {
  const [r, c] = v.s, turn = <T,>(l: T[]): T[] => l.map((_, k) => l[Math.floor(k / c) + (k % c) * r])
  return { ...v, s: [c, r], v: turn(v.v!), ...(v.i ? { i: turn(v.i) } : {}) }
}
export const sizeText = (s: number[]): string => s.join('x')
const shape = (s: number[]): string => (s.length !== 2 ? sizeText(s) + ' dizi' : s[0] === 1 && s[1] === 1 ? 'tek bir değer' : s[0] === 1 ? 'satır vektörü' : s[1] === 1 ? 'sütun vektörü' : `${sizeText(s)} matris`)

export interface Verdict1 { ok: boolean; why?: string }
const no = (why?: string): Verdict1 => ({ ok: false, why })

/** Compares a variable with the expected value. `open` is false for hidden tests, whose numbers stay secret. */
export function compareValue(name: string, got: Value | null, want: Value, tolerance: Tolerance = DEFAULT_TOLERANCE, open = true): Verdict1 {
  if (!got) return no(`${name} adında bir değişken oluşmadı. Yazımını kontrol et, büyük ve küçük harf farklı sayılır.`)
  const a = asText(got), b = asText(want), numeric = (v: Value): boolean => v.c === 'double' || v.c === 'single' || v.c === 'logical' || INTEGER.test(v.c)
  if (a.big || b.big || a.other) return no(`${name} beklenenden çok farklı: ${sizeText(a.s)} boyutunda bir ${a.c}.`)
  if (numeric(a) && numeric(b)) {
    const type = a.c === b.c ? null : `${name} için değer doğru, ama türü ${TYPE_TR[a.c] ?? a.c}. Beklenen tür ${TYPE_TR[b.c] ?? b.c}.`
    if (a.s.join() !== b.s.join()) {
      if (a.s.length === 2 && b.s.length === 2 && a.s[0] === b.s[1] && a.s[1] === b.s[0] && sameNumbers(flip(a), b, tolerance) < 0) {
        if (b.s[0] === 1) return no(`${name}: değerler doğru ama yönü ters. Satır vektörü bekleniyordu, sütun geldi.`)
        if (b.s[1] === 1) return no(`${name}: değerler doğru ama yönü ters. Sütun vektörü bekleniyordu, satır geldi.`)
        return no(`${name}: değerler doğru ama satırlarla sütunlar yer değiştirmiş.`)
      }
      if (!count(a.s)) return no(`${name} boş kalmış.`)
      const line = (s: number[]): boolean => s.length === 2 && (s[0] === 1 || s[1] === 1) && count(s) > 1
      if (line(a.s) && line(b.s) && (a.s[0] === 1) === (b.s[0] === 1)) return no(`${name}: ${count(b.s)} eleman bekleniyordu, ${count(a.s)} eleman geldi.${Math.abs(count(a.s) - count(b.s)) === 1 ? ' Baştaki ve sondaki elemana bak.' : ''}`)
      return no(`${name}: boyut farklı. ${cap(shape(b.s))} bekleniyordu (${sizeText(b.s)}), ${shape(a.s)} geldi (${sizeText(a.s)}).`)
    }
    const k = sameNumbers(a, b, tolerance)
    if (k < 0) return type ? no(type) : { ok: true }
    if (!count(b.s)) return { ok: true }
    const x = num(a.v![k]), y = num(b.v![k])
    if (!a.i && b.i) return no(`${name}: sonuç karmaşık olmalıydı, sanal kısım kaybolmuş.`)
    if (a.i && !b.i) return no(`${name}: sonuç karmaşık çıktı. Negatif bir sayının karekökünü ya da logaritmasını alıyor olabilirsin.`)
    if (Number.isNaN(x)) return no(`${name}: sonuç NaN, yani tanımsız bir işlem var (örneğin 0/0).`)
    if (!Number.isFinite(x) && Number.isFinite(y)) return no(`${name}: sonuç sonsuz çıktı. Sıfıra bölme olabilir.`)
    if (y !== 0 && b.v!.every((_, j) => near(num(a.v![j]), -num(b.v![j]), tolerance))) return no(`${name}: değer doğru, işareti ters.`)
    const all = (r: number): boolean => b.v!.every((_, j) => near(num(a.v![j]), num(b.v![j]) * r, { rel: 1e-6, abs: 1e-12 }))
    if (y !== 0 && (all(180 / Math.PI) || all(Math.PI / 180))) return no(`${name}: sonuç derece ile radyan karışmış gibi görünüyor.`)
    if (Math.abs(x - y) < 0.01 * Math.abs(y)) return no(`${name}: sonuç çok yakın ama aynı değil. Bir ara değeri yuvarlamış ya da pi yerine 3.14 yazmış olabilirsin.`)
    if (count(b.s) > 1) return no(open ? `${name}: ilk fark ${where(k, b.s)}. Beklenen ${short(y)}, gelen ${short(x)}.` : `${name}: ilk fark ${where(k, b.s)}.`)
    return no(open ? `${name}: ${short(y)} bekleniyordu, ${short(x)} geldi.` : `${name} bu testte yanlış çıkıyor. Kodun yalnızca örnekteki sayılar için mi doğru?`)
  }
  if (a.c !== b.c) return no(`${name}: tür farklı. Beklenen ${TYPE_TR[b.c] ?? b.c}, gelen ${TYPE_TR[a.c] ?? a.c}.`)
  if (b.c === 'char') {
    const x = (a.v ?? []).join('\n'), y = (b.v ?? []).join('\n')
    if (x === y && (x !== '' || count(a.s) === count(b.s))) return { ok: true }
    if (x.replace(/\s+/g, '') === y.replace(/\s+/g, '')) return no(`${name}: harfler doğru, boşluklar farklı.`)
    if (x.toLocaleLowerCase('tr') === y.toLocaleLowerCase('tr')) return no(`${name}: yalnızca büyük/küçük harf farkı var.`)
    return no(open ? `${name}: '${y}' bekleniyordu, '${x}' geldi.` : `${name}: metin beklenenden farklı.`)
  }
  if (b.c === 'function_handle') return a.f?.replace(/\s/g, '') === b.f?.replace(/\s/g, '') ? { ok: true } : no(`${name}: fonksiyon beklenenden farklı.`)
  if (a.s.join() !== b.s.join()) return no(`${name}: boyut farklı. Beklenen ${sizeText(b.s)}, gelen ${sizeText(a.s)}.`)
  if (b.c === 'cell' || b.c === 'string') {
    for (const [k, x] of (b.v ?? []).entries()) {
      const r = b.c === 'string' ? { ok: a.v![k] === x } : compareValue(`${name}{${k + 1}}`, a.v![k], x, tolerance, open)
      if (!r.ok) return 'why' in r ? r : no(`${name}: ${k + 1}. eleman farklı.`)
    }
    return { ok: true }
  }
  if (b.c === 'struct') {
    for (const [k, x] of (b.v ?? []).entries()) {
      const y = a.v![k], extra = Object.keys(y).find(f => !(f in x)), at = b.v!.length > 1 ? `${name}(${k + 1})` : name
      for (const f of Object.keys(x)) { if (!(f in y)) return no(`${at} içinde ${f} alanı yok.`); const r = compareValue(`${at}.${f}`, y[f], x[f], tolerance, open); if (!r.ok) return r }
      if (extra) return no(`${at} içinde fazladan ${extra} alanı var.`)
    }
    return { ok: true }
  }
  return no(`${name}: ${b.c} türü karşılaştırılamıyor.`)
}
const cap = (s: string): string => s[0].toLocaleUpperCase('tr') + s.slice(1)
const where = (k: number, s: number[]): string => (s.length === 2 && s[0] > 1 && s[1] > 1 ? `${(k % s[0]) + 1}. satır ${Math.floor(k / s[0]) + 1}. sütunda` : `${k + 1}. elemanda`)

// --- values as text ---
/** A number the way MATLAB shows it: about five digits. */
export function short(x: number, digits = 5): string {
  if (Number.isNaN(x)) return 'NaN'
  if (!Number.isFinite(x)) return x > 0 ? 'Inf' : '-Inf'
  if (Number.isInteger(x) && Math.abs(x) < 1e10) return String(x)
  const p = Number(x.toPrecision(digits)), size = Math.abs(p)
  return size !== 0 && (size >= 1e10 || size < 1e-4) ? p.toExponential().replace(/e([+-])(\d)$/, 'e$10$2') : String(p)
}
const element = (v: Value, k: number, digits: number): string => {
  if (v.c === 'logical') return count(v.s) === 1 ? (v.v![k] ? 'true' : 'false') : String(v.v![k])
  const re = num(v.v![k])
  if (!v.i) return short(re, digits)
  const im = num(v.i[k])
  return `${short(re, digits)} ${im < 0 || Object.is(im, -0) ? '-' : '+'} ${short(Math.abs(im), digits)}i`
}
/** A value in one line, written so that it could be typed into MATLAB. */
export function valueText(v: Value | null, digits = 5, limit = 200): string {
  if (!v) return '(yok)'
  const size = `${sizeText(v.s)} ${v.c}`
  if (v.f) return v.f
  if (v.big || v.other || v.s.length > 2 || !v.v) return size
  let t: string
  if (v.c === 'char') t = v.v.length === 0 ? "''" : v.v.length === 1 ? `'${v.v[0]}'` : `[${v.v.map(r => `'${r}'`).join('; ')}]`
  else if (v.c === 'string') t = v.v.length === 1 ? `"${v.v[0]}"` : `[${v.v.map(r => `"${r}"`).join(' ')}]`
  else if (v.c === 'cell') t = `{${v.v.map(x => valueText(x, digits, limit)).join(', ')}}`
  else if (v.c === 'struct') t = v.v.length === 1 ? Object.entries(v.v[0]).map(([k, x]) => `${k}: ${valueText(x as Value, digits, limit)}`).join(', ') : size
  else {
    const [r, c] = v.s
    if (!count(v.s)) t = '[]'
    else if (r === 1 && c === 1) t = element(v, 0, digits)
    else t = `[${Array.from({ length: r }, (_, i) => Array.from({ length: c }, (_, j) => element(v, i + j * r, digits)).join(v.i ? ', ' : ' ')).join('; ')}]`
  }
  return t.length > limit ? size : t
}

// --- figures ---
export interface Axes { figure: number; title: string; xlabel: string; ylabel: string; zlabel: string; grid: boolean; legend?: string[]; xlim?: number[]; ylim?: number[]; xscale?: string; yscale?: string; items: { type: string; x?: Value; y?: Value; z?: Value; linestyle?: string; marker?: string; color?: number[]; width?: number }[] }
const STYLE: Record<string, string> = { '-': 'düz', '--': 'kesik', ':': 'noktalı', '-.': 'nokta çizgi', none: 'çizgisiz' }

const COLOR: Record<string, [number[], string]> = { r: [[1, 0, 0], 'kırmızı'], g: [[0, 1, 0], 'yeşil'], b: [[0, 0, 1], 'mavi'], k: [[0, 0, 0], 'siyah'] }
/** Octave builds bars and stems from a group of simpler objects and does not name the kind. */
const GROUPS = ['bar', 'stem', 'stairs', 'area', 'contour', 'errorbar', 'scatter']
export type ItemData = { x?: Value; y?: Value; z?: Value }

/** Checks the properties of the graphics objects, never the picture. `data` are the expected values of the items, all panels in a row. */
export function compareFigure(all: Axes[] | undefined, spec: FigureSpec, data: ItemData[], tolerance: Tolerance = DEFAULT_TOLERANCE): Verdict1 {
  if (!all?.length) return no('Grafik çizilmedi.')
  if (!spec.panels) return compareAxes(all.at(-1)!, spec, data, tolerance)
  if (all.length !== spec.panels.length) return no(`${spec.panels.length} ayrı grafik alanı bekleniyordu, ${all.length} tane var.`)
  let used = 0
  for (const [n, p] of spec.panels.entries()) {
    const count = p.items?.length ?? 0, r = compareAxes(all[n], p, data.slice(used, used + count), tolerance)
    used += count
    if (!r.ok) return no(`${n + 1}. alan: ${r.why}`)
  }
  return { ok: true }
}
function compareAxes(ax: Axes, spec: FigureSpec, data: ItemData[], tolerance: Tolerance): Verdict1 {
  for (const [k, tr] of [['title', 'Başlık'], ['xlabel', 'Yatay eksenin adı'], ['ylabel', 'Dikey eksenin adı'], ['zlabel', 'z ekseninin adı']] as const) {
    const want = spec[k], got = ax[k]?.trim()
    if (want !== undefined && got !== want) return no(got ? `${tr} farklı: "${want}" bekleniyordu, "${got}" yazıyor.` : `${tr} eksik.`)
  }
  if (spec.grid !== undefined && spec.grid !== ax.grid) return no(spec.grid ? 'Izgara açık değil.' : 'Izgara kapalı olmalıydı.')
  for (const [k, tr] of [['xlim', 'Yatay eksenin'], ['ylim', 'Dikey eksenin']] as const) if (spec[k] && !spec[k].every((x, i) => Math.abs(x - (ax[k]?.[i] ?? NaN)) < 1e-6)) return no(`${tr} sınırları ${spec[k].join(' ile ')} arasında olmalı.`)
  for (const [k, tr] of [['xscale', 'Yatay'], ['yscale', 'Dikey']] as const) if (spec[k] && ax[k] !== spec[k]) return no(`${tr} eksen ${spec[k] === 'log' ? 'logaritmik' : 'doğrusal'} olmalı.`)
  if (spec.legend && spec.legend.join('|') !== (ax.legend ?? []).join('|')) return no(ax.legend?.length ? `Açıklama kutusunda "${ax.legend.join('", "')}" yazıyor, "${spec.legend.join('", "')}" bekleniyordu.` : 'Açıklama kutusu (legend) yok.')
  const left = [...ax.items], flat = (v: Value): Value => (v.s.length === 2 && v.s[1] === 1 ? flip(v) : v)
  for (const [n, item] of (spec.items ?? []).entries()) {
    const kind = item.type ?? 'line', same = left.filter(i => i.type === kind || (i.type === 'hggroup' && GROUPS.includes(kind))), name = (spec.items!.length > 1 ? n + 1 + '. çizgi' : 'Çizgi')
    if (!same.length) return no(kind === 'line' ? `Grafikte ${spec.items!.length} çizgi bekleniyordu, ${ax.items.filter(i => i.type === 'line').length} çizgi var.` : `Grafikte ${kind} türünde bir çizim yok.`)
    const hit = same.find(i => (['x', 'y', 'z'] as const).every(d => !data[n][d] || (i[d] && compareValue(d, flat(i[d]!), flat(data[n][d]!), tolerance).ok)))
    if (!hit) {
      const wrong = same.length === 1 ? (['x', 'y', 'z'] as const).find(d => data[n][d] && !(same[0][d] && compareValue(d, flat(same[0][d]!), flat(data[n][d]!), tolerance).ok)) : undefined
      return no(wrong ? `${name}: ${wrong} değerleri beklenenden farklı.` : `${name} için beklenen veri grafikte yok.`)
    }
    if (item.style && hit.linestyle !== item.style) return no(`${name}: çizgi stili ${STYLE[item.style] ?? item.style} olmalı ('${item.style}').`)
    if (item.marker && hit.marker !== item.marker) return no(`${name}: işaretçi '${item.marker}' olmalı.`)
    if (item.color && !COLOR[item.color][0].every((c, i) => Math.abs(c - (hit.color?.[i] ?? -1)) < 0.01)) return no(`${name}: renk ${COLOR[item.color][1]} olmalı ('${item.color}').`)
    if (item.width && Math.abs((hit.width ?? 0) - item.width) > 0.01) return no(`${name}: çizgi kalınlığı ${item.width} olmalı.`)
    left.splice(left.indexOf(hit), 1)
  }
  return { ok: true }
}

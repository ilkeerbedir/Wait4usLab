// The expected values of the calculation questions, found a second time without MATLAB, without Octave and on a different way than the reference solution.
type Given = Record<string, number | number[]>
const n = (x: number | number[]): number => x as number, l = (x: number | number[]): number[] => (Array.isArray(x) ? x : [x])
/** Area under f with Simpson's rule. */
const area = (f: (x: number) => number, a: number, b: number, steps = 2000): number => { const h = (b - a) / steps; let s = f(a) + f(b); for (let i = 1; i < steps; i++) s += f(a + i * h) * (i % 2 ? 4 : 2); return (s * h) / 3 }
/** Zero of a rising function between a and b. */
const bisect = (f: (x: number) => number, a: number, b: number): number => { for (let i = 0; i < 200; i++) { const m = (a + b) / 2; if (f(m) < 0) a = m; else b = m } return (a + b) / 2 }

export const INDEPENDENT: Record<string, (g: Given) => Record<string, number | number[]>> = {
  // adding the price once per person
  'deg-hazir': g => { let t = 0; for (let i = 0; i < n(g.kisi); i++) t += n(g.bilet); return { toplam: t } },
  'deg-buyuk-kucuk': () => ({ cap: 5 + 5 }),
  'deg-takas': g => ({ a: n(g.b), b: n(g.a) }),
  // the average is the point with the same distance to both numbers
  'isl-ortalama': g => ({ ort: bisect(x => x - n(g.a) - (n(g.b) - x), Math.min(n(g.a), n(g.b)) - 1, Math.max(n(g.a), n(g.b)) + 1) }),
  // at 1 volt the currents add up, their sum is 1 / R
  'isl-direnc': g => ({ R: 1 / (1 / n(g.R1) + 1 / n(g.R2)) }),
  // law of cosines around a square
  'isl-hipotenus': g => ({ c: bisect(c => c * c - n(g.a) * n(g.a) - n(g.b) * n(g.b), 0, n(g.a) + n(g.b)) }),
  // counting the seconds one by one
  'isl-saniye': g => { let d = 0, s = 0; for (let i = 0; i < n(g.sure); i++) if (++s === 60) { s = 0; d++ } return { dakika: d, saniye: s } },
  // the sine is the area under the cosine
  'isl-derece': g => ({ y: area(Math.cos, 0, (n(g.aci) * Math.PI) / 180) }),
  // solving C dV/dt = (V0 - V) / R in small steps (Runge-Kutta)
  'isl-rc': g => {
    const f = (v: number): number => (n(g.V0) - v) / (n(g.R) * n(g.C)), h = n(g.t) / 2000
    let v = 0
    for (let i = 0; i < 2000; i++) { const a = f(v), b = f(v + (h * a) / 2), c = f(v + (h * b) / 2), d = f(v + h * c); v += (h * (a + 2 * b + 2 * c + d)) / 6 }
    return { V: v }
  },
  'vek-cift': g => { const r: number[] = []; for (let i = 1; i <= n(g.n); i++) if (i % 2 === 0) r.push(i); return { cift: r } },
  // every point lies in the middle of its neighbours, so only the ends are needed
  'vek-linspace': g => { const N = n(g.N); return { t: Array.from({ length: N }, (_, i) => (n(g.T) * i) / (N - 1)) } },
  'vek-ozet': g => { const s = l(g.sicaklik), sorted = [...s].sort((a, b) => a - b); return { ort: bisect(m => s.reduce((t, x) => t + (m - x), 0), sorted[0] - 1, sorted.at(-1)! + 1), fark: sorted.at(-1)! - sorted[0] } },
  // first and last, second and second last ... always give the same sum
  'vek-toplam': g => ({ toplam: (n(g.n) * (n(g.n) + 1)) / 2 }),
  // the straight line through the freezing and the boiling point of water
  'vek-fahrenheit': g => ({ F: l(g.C).map(c => 32 + ((212 - 32) * (c - 0)) / (100 - 0)) }),
  'vek-uclar': g => { const w = new Array<number>(l(g.v).length + 2).fill(0); l(g.v).forEach((x, i) => { w[i + 1] = x }); return { w, v: g.v } }
}
/** Text on the screen, with the rounding done by hand on whole numbers. */
const fixed = (x: number, digits: number): string => { const r = String(Math.round(x * 10 ** digits)).padStart(digits + 1, '0'); return r.slice(0, -digits) + '.' + r.slice(-digits) }
export const INDEPENDENT_OUT: Record<string, (g: Given) => string> = {
  'bet-num2str': g => 'Sicaklik: ' + String(g.sicaklik),
  'bet-rapor': g => `Guc: ${fixed(n(g.V) * n(g.I), 2)} W`,
  'bet-tirnak': () => `Hiz: ${fixed(120 / 1.5, 1)} km/sa`,
  'bet-fis': g => `Gerilim: ${fixed(n(g.V), 1)} V\nAkim: ${fixed(n(g.V) / n(g.R), 3)} A\nGuc: ${fixed(n(g.V) ** 2 / n(g.R), 3)} W`
}

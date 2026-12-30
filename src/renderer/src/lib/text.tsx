import { useEffect, useState, type ReactNode } from 'react'

const inline = (s: string): ReactNode[] => s.split(/(`[^`]+`|\*\*[^*]+\*\*)/).map((p, i) =>
  p.startsWith('`') && p.endsWith('`') && p.length > 2 ? <code key={i}>{p.slice(1, -1)}</code> : p.startsWith('**') && p.length > 4 ? <strong key={i}>{p.slice(2, -2)}</strong> : p)

/** Read-only code in the editor's colors. */
export function Code({ children, lang = 'matlab' }: { children: string; lang?: string }) {
  const [html, setHtml] = useState('')
  useEffect(() => { let on = true; if (lang === 'matlab' || lang === 'hatali') void import('./monaco').then(({ monaco }) => monaco.editor.colorize(children, 'matlab', { tabSize: 4 })).then(h => { if (on) setHtml(h) }); return () => { on = false } }, [children, lang])
  // colorize escapes the code itself, its output only contains span and br elements
  return html ? <pre className="block" dangerouslySetInnerHTML={{ __html: html.replace(/<br\/>$/, '') }} /> : <pre className="block">{children}</pre>
}

const BLOCKS: Record<string, string> = { cikti: 'Çıktı' }

/** A small Markdown subset: paragraphs, ## headings, - lists, ``` blocks, `code` and **bold**. A block named cikti belongs to the code above it, hatali marks code that has to fail. */
export function Text({ children }: { children: string }) {
  const parts = children.split(/^```(\w*)\n([\s\S]*?)^```$/m), out: ReactNode[] = []
  for (let i = 0; i < parts.length; i += 3) {
    parts[i].split(/\n{2,}/).map(b => b.trim()).filter(Boolean).forEach((b, k) => {
      const key = i + '-' + k, l = b.split('\n')
      if (b.startsWith('## ')) out.push(<h2 key={key}>{inline(b.slice(3))}</h2>)
      else if (l.every(x => x.startsWith('- '))) out.push(<ul key={key}>{l.map((x, j) => <li key={j}>{inline(x.slice(2))}</li>)}</ul>)
      else out.push(<p key={key}>{l.flatMap((x, j) => (j ? [<br key={'b' + j} />, ...inline(x)] : inline(x)))}</p>)
    })
    if (parts[i + 2] !== undefined) {
      const label = BLOCKS[parts[i + 1]]
      out.push(label ? <div key={i} className="io"><small>{label}</small><pre>{parts[i + 2].trimEnd()}</pre></div> : <Code key={i} lang={parts[i + 1]}>{parts[i + 2].trimEnd()}</Code>)
    }
  }
  return <>{out}</>
}
export const Inline = ({ children }: { children: string }) => <>{inline(children)}</>

/** Most runs are over in less than a millisecond. */
export const took = (ms: number): string => (ms < 1 ? '1 ms altı' : `${ms} ms`)
export const duration = (s: number): string => { const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60); return h ? `${h} sa ${m} dk` : `${m} dk` }
export const clock = (s: number): string => { const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), p = (n: number): string => String(n).padStart(2, '0'); return h ? `${h}:${p(m)}:${p(s % 60)}` : `${m}:${p(s % 60)}` }
export const dayKey = (d: Date): string => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
export const pct = (a: number, b: number): string => (b ? '%' + Math.round((a / b) * 100) : '–')

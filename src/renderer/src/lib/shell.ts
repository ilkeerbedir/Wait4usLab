// The terminal: a small command line that also shows what the code prints.
import { FitAddon } from '@xterm/addon-fit'
import { Terminal } from '@xterm/xterm'
import { color } from '../theme'

const rgb = (h: string): string => `\x1b[38;2;${[1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)).join(';')}m`
const C = { green: rgb(color.ok), blue: rgb(color.accent), red: rgb(color.bad), yellow: rgb(color.warn), dim: rgb(color.note), off: '\x1b[0m' }
export const paint = (c: keyof typeof C, s: string): string => C[c] + s + C.off
const PROMPT = `\x1b[1m${rgb(color.play)}❯${C.off}  ${C.blue}~/Wait4usLab${C.off} `

export interface ShellHost { command(line: string): void; stop(): void }

export class Shell {
  readonly term = new Terminal({
    fontFamily: '"Prompt Sign", "Cascadia Mono", "JetBrains Mono", Consolas, monospace', fontSize: 15, lineHeight: 1.4, fontWeightBold: '700', cursorBlink: false, cursorStyle: 'block', cursorInactiveStyle: 'block', convertEol: true, scrollback: 5000,
    theme: { background: color.terminal, foreground: color.text, cursor: '#e3e3e3', cursorAccent: color.terminal, selectionBackground: '#4a5a6e', red: color.bad, green: color.ok, yellow: color.warn, blue: color.accent }
  })
  private fitter = new FitAddon()
  private line = ''
  private pos = 0
  private history: string[] = []
  private at = 0
  private prompted = false
  private col0 = true
  private typed = false
  mode: 'shell' | 'busy' = 'shell'
  host!: ShellHost

  constructor() {
    this.term.loadAddon(this.fitter)
    this.term.onData(d => this.onData(d))
    this.term.attachCustomKeyEventHandler(e => {
      // with a selection Ctrl+C copies, without one it stops the program
      if (e.type === 'keydown' && e.ctrlKey && e.code === 'KeyC' && this.term.hasSelection()) { void navigator.clipboard.writeText(this.term.getSelection()); this.term.clearSelection(); return false }
      return !(e.ctrlKey && !e.altKey && /^(Key[VSBJ]|Enter|Comma|NumpadAdd|NumpadSubtract)$/.test(e.code)) && !(e.altKey && /^Arrow(Left|Right)$/.test(e.code)) && !/^F\d+$/.test(e.code)
    })
  }
  mount(el: HTMLElement): () => void {
    this.term.open(el)
    ;(this.term as any)._core.coreService.isCursorInitialized = true // show the cursor before the first click
    const o = new ResizeObserver(() => this.fit()); o.observe(el); this.fit()
    return () => o.disconnect()
  }
  fit(): void { try { this.fitter.fit() } catch { /* the panel is hidden */ } }

  /** Writes a line above the prompt. */
  print(text: string): void {
    if (this.prompted) { this.term.write('\r\x1b[K'); this.prompted = false } else if (!this.col0) this.term.write('\n')
    this.term.write(text + '\n'); this.col0 = true
    if (this.mode === 'shell') this.prompt()
  }
  /** Shows a command as if it had been typed. The buttons use this. */
  echo(cmd: string): void { if (this.typed) return; if (!this.prompted) this.prompt(); this.term.write('\r\x1b[K' + PROMPT + cmd + '\n'); this.line = ''; this.pos = 0; this.prompted = false; this.col0 = true }
  data(text: string, err = false): void { this.term.write(err ? paint('red', text) : text); if (text) this.col0 = text.endsWith('\n') }
  prompt(): void { if (this.prompted) return; if (!this.col0) this.term.write('\n'); this.prompted = true; this.col0 = false; this.redraw() }
  setMode(m: Shell['mode']): void { this.mode = m; if (m === 'shell') this.prompt(); else { this.line = ''; this.pos = 0; if (this.prompted) { this.term.write('\r\x1b[K'); this.prompted = false; this.col0 = true } } }
  clear(): void { this.term.write('\x1b[2J\x1b[3J\x1b[H'); this.prompted = false; this.col0 = true; if (this.mode === 'shell') this.prompt() }

  private redraw(): void { const back = this.line.length - this.pos; this.term.write('\r\x1b[K' + PROMPT + this.line + (back ? `\x1b[${back}D` : '')) }

  private onData(d: string): void {
    if (this.mode === 'busy') { if (d === '\x03') this.host.stop(); return }
    if (d.startsWith('\x1b')) {
      if (d === '\x1b[D' && this.pos) this.pos--
      else if (d === '\x1b[C' && this.pos < this.line.length) this.pos++
      else if (d === '\x1b[H') this.pos = 0
      else if (d === '\x1b[F') this.pos = this.line.length
      else if (d === '\x1b[3~') this.line = this.line.slice(0, this.pos) + this.line.slice(this.pos + 1)
      else if (d === '\x1b[A' && this.at > 0) { this.line = this.history[--this.at]; this.pos = this.line.length }
      else if (d === '\x1b[B' && this.at < this.history.length) { this.line = this.history[++this.at] ?? ''; this.pos = this.line.length }
      return this.redraw()
    }
    for (const c of d.replace(/\r\n?/g, '\n')) {
      if (c === '\n') {
        const l = this.line.trim(); this.term.write('\n'); this.line = ''; this.pos = 0; this.prompted = false; this.col0 = true
        if (l) { if (this.history.at(-1) !== l) this.history.push(l); this.at = this.history.length; this.typed = true; this.host.command(l); this.typed = false }
        if (this.mode === 'shell') this.prompt()
        if (this.mode !== 'shell') return
      } else if (c === '\x7f' || c === '\b') { if (this.pos) { this.line = this.line.slice(0, this.pos - 1) + this.line.slice(this.pos); this.pos--; this.redraw() } }
      else if (c === '\x03') { this.term.write('^C\n'); this.line = ''; this.pos = 0; this.prompted = false; this.col0 = true; this.prompt() }
      else if (c === '\x0c') this.clear()
      else if (c >= ' ') { this.line = this.line.slice(0, this.pos) + c + this.line.slice(this.pos); this.pos++; this.redraw() }
    }
  }
}
export const shell = new Shell()

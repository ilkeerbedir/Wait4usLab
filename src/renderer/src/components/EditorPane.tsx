import { Play, RotateCcw, Square } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { isAnswerType, type PublicQuestion } from '@shared/types'
import { completion, monaco, THEME } from '../lib/monaco'
import { check, editor, fileName, findQuestion, get, locked, question, runCode, stopRun, useCursor, useParts, useStore, workspaceOf } from '../store'

/** Models that show the errors of the last run. */
const marked = new WeakSet<monaco.editor.ITextModel>()
const models = new Map<string, { model: monaco.editor.ITextModel; view: monaco.editor.ICodeEditorViewState | null }>()
/** After an import the open models no longer match the database. */
editor.drop = (): void => { for (const m of models.values()) m.model.dispose(); models.clear() }
/** Only the last few questions keep their undo history, otherwise every opened question would stay in memory. */
const KEEP = 8
function use(key: string): void {
  const m = models.get(key)!
  models.delete(key); models.set(key, m) // the map keeps its order, so the first one is the oldest
  for (const [k, old] of models) { if (models.size <= KEEP) break; old.model.dispose(); models.delete(k) }
}

export function EditorPane() {
  const s = useParts('qid', 'states', 'run', 'checking', 'questions'), q = question(s), lock = locked(s, q), answered = isAnswerType(q.type) && !lock
  return (
    <section className="edit" aria-label="Kod editörü">
      <div className="tabs">
        <span className="file">{fileName(q)}</span>
        <span className="grow" />
        <button type="button" className="icon" disabled={lock} aria-label="Sıfırla" title="Başlangıç koduna dön (Ctrl+Z geri alır)" onClick={() => editor.reset()}><RotateCcw size={19} strokeWidth={1.8} /></button>
        {s.run
          ? <button type="button" className="run stop" title="Durdur (Shift+F5)" onClick={stopRun}><Square size={15} fill="currentColor" />Durdur</button>
          : <button type="button" className="run" disabled={lock || s.checking} title={lock ? 'Önce soruyu cevapla' : 'Çalıştır (Ctrl+Enter)'} onClick={() => void runCode()}><Play size={19} strokeWidth={2} />Çalıştır</button>}
        <button type="button" className="check" disabled={s.checking || !!s.run || answered} title="Kontrol et (Ctrl+Shift+Enter)" onClick={() => void check()}>Kontrol et</button>
      </div>
      <CodeEditor />
    </section>
  )
}

function CodeEditor() {
  const host = useRef<HTMLDivElement>(null), ed = useRef<monaco.editor.IStandaloneCodeEditor>(null)
  const qid = useStore(s => s.qid), ws = useStore(workspaceOf), v = useStore(s => s.settings), ro = useStore(s => locked(s, question(s))), problems = useStore(s => s.problems[s.qid]), epoch = useStore(s => s.epoch)

  useEffect(() => {
    const e = (ed.current = monaco.editor.create(host.current!, {
      theme: THEME, model: null, automaticLayout: true, fontFamily: '"JetBrains Mono", "Cascadia Code", Consolas, monospace', fontWeight: '500', fontLigatures: false,
      padding: { top: 8, bottom: 8 }, lineNumbersMinChars: 4, lineDecorationsWidth: 10, glyphMargin: false, folding: true, showFoldingControls: 'mouseover', renderLineHighlight: 'all', renderLineHighlightOnlyWhenFocus: false, renderFinalNewline: 'off',
      scrollBeyondLastLine: false, bracketPairColorization: { enabled: false }, matchBrackets: 'near', autoClosingBrackets: 'always', autoClosingQuotes: 'always', autoIndent: 'full', tabCompletion: 'on', wordBasedSuggestions: 'off',
      overviewRulerLanes: 0, hideCursorInOverviewRuler: true, guides: { indentation: false }, stickyScroll: { enabled: false }, occurrencesHighlight: 'off', cursorWidth: 2, fixedOverflowWidgets: true, lightbulb: { enabled: 'off' as never },
      readOnlyMessage: { value: 'Önce soruyu cevapla. Doğru olunca kodu değiştirebilirsin.' }, scrollbar: { verticalScrollbarSize: 11, horizontalScrollbarSize: 11, useShadows: false }
    }))
    void document.fonts.ready.then(() => monaco.editor.remeasureFonts())
    e.onDidChangeCursorPosition(c => useCursor.setState({ line: c.position.lineNumber, column: c.position.column }))
    editor.value = () => e.getValue()
    editor.focus = () => e.focus()
    editor.goto = (l, c) => { e.revealLineInCenterIfOutsideViewport(l); e.setPosition({ lineNumber: l, column: c }); e.focus() }
    editor.action = async id => { await e.getAction(id)?.run() }
    return () => e.dispose()
  }, [])

  useEffect(() => {
    completion.enabled = v.completion
    ed.current!.updateOptions({ fontSize: v.fontSize, lineHeight: Math.round(v.fontSize * 1.5), minimap: { enabled: v.minimap }, wordWrap: v.wordWrap ? 'on' : 'off', quickSuggestions: v.completion ? { other: true, comments: false, strings: false } : false, suggestOnTriggerCharacters: v.completion })
    for (const m of models.values()) m.model.updateOptions({ tabSize: v.tabSize, insertSpaces: true })
  }, [v.fontSize, v.minimap, v.wordWrap, v.tabSize, v.completion])
  useEffect(() => { ed.current!.updateOptions({ readOnly: ro, domReadOnly: ro }) }, [ro, qid])

  // open the draft that belongs to the question and the workspace
  useEffect(() => {
    const e = ed.current!, q = findQuestion(get(), qid) as PublicQuestion, key = ws + '/' + qid
    let on = true, timer = 0, dirty = false, sub: monaco.IDisposable | null = null
    const save = async (): Promise<void> => {
      clearTimeout(timer)
      const m = models.get(key)
      if (!dirty || !m || m.model.isDisposed()) return
      dirty = false; await window.api.saveDraft(ws, qid, m.model.getValue())
    }
    void (async () => {
      let m = models.get(key)
      if (!m) {
        const model = monaco.editor.createModel((await window.api.draft(ws, qid)) ?? q.code, 'matlab', monaco.Uri.parse(`inmemory://code/${encodeURIComponent(ws)}/${qid}/${Date.now()}/${fileName(q)}`))
        model.updateOptions({ tabSize: get().settings.tabSize, insertSpaces: true, bracketColorizationOptions: { enabled: false, independentColorPoolPerBracketType: false } }); model.setEOL(monaco.editor.EndOfLineSequence.LF)
        models.set(key, (m = { model, view: null }))
      }
      if (!on) return
      use(key)
      e.setModel(m.model)
      if (m.view) e.restoreViewState(m.view); else e.setPosition({ lineNumber: q.cursor?.line ?? 1, column: q.cursor?.column ?? 1 })
      const p = e.getPosition()!
      useCursor.setState({ line: p.lineNumber, column: p.column })
      if (get().view === 'work' && !locked(get(), q)) e.focus()
      sub = m.model.onDidChangeContent(() => {
        dirty = true; clearTimeout(timer); timer = window.setTimeout(() => void save(), 600)
        if (marked.delete(m!.model)) monaco.editor.setModelMarkers(m!.model, 'engine', []) // the code changed, old errors no longer apply
      })
      editor.flush = save
      editor.reset = () => { e.pushUndoStop(); e.executeEdits('reset', [{ range: m!.model.getFullModelRange(), text: q.code }]); e.pushUndoStop(); e.setPosition({ lineNumber: q.cursor?.line ?? 1, column: q.cursor?.column ?? 1 }); e.focus() }
    })()
    const leave = (): void => void save()
    window.addEventListener('beforeunload', leave)
    return () => { on = false; const m = models.get(key); if (m && !m.model.isDisposed() && e.getModel() === m.model) m.view = e.saveViewState(); void save(); sub?.dispose(); window.removeEventListener('beforeunload', leave) }
  }, [qid, ws, ro, epoch])

  // show the errors under the lines
  useEffect(() => {
    const m = ed.current?.getModel()
    if (!m || !problems) return
    marked.add(m)
    monaco.editor.setModelMarkers(m, 'engine', problems.diagnostics.filter(d => d.line > 0).map(d => {
      const line = Math.min(d.line, m.getLineCount()), w = m.getWordAtPosition({ lineNumber: line, column: d.column }), max = m.getLineMaxColumn(line)
      const from = w?.startColumn ?? Math.min(d.column, Math.max(1, max - 1))
      return { severity: monaco.MarkerSeverity.Error, startLineNumber: line, endLineNumber: line, startColumn: from, endColumn: w?.endColumn ?? from + 1, message: (d.tr ? d.tr + '\n' : '') + d.message, source: get().engine?.name }
    }))
  }, [problems])

  return <div className="monaco" ref={host} />
}

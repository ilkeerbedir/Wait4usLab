// Monaco with MATLAB only, other languages are left out of the bundle. Its own texts are in Turkish.
import 'monaco-editor/nls/lang/tr'
import * as monaco from 'monaco-editor/editor/editor.api'
import 'monaco-editor/features/bracketMatching/register'
import 'monaco-editor/features/caretOperations/register'
import 'monaco-editor/features/clipboard/register'
import 'monaco-editor/features/codicon/register'
import 'monaco-editor/features/comment/register'
import 'monaco-editor/features/contextmenu/register'
import 'monaco-editor/features/cursorUndo/register'
import 'monaco-editor/features/find/register'
import 'monaco-editor/features/folding/register'
import 'monaco-editor/features/format/register'
import 'monaco-editor/features/hover/register'
import 'monaco-editor/features/indentation/register'
import 'monaco-editor/features/lineSelection/register'
import 'monaco-editor/features/linesOperations/register'
import 'monaco-editor/features/longLinesHelper/register'
import 'monaco-editor/features/multicursor/register'
import 'monaco-editor/features/readOnlyMessage/register'
import 'monaco-editor/features/smartSelect/register'
import 'monaco-editor/features/snippet/register'
import 'monaco-editor/editor/contrib/suggest/browser/suggestController'
import 'monaco-editor/features/tokenization/register'
import 'monaco-editor/features/unusualLineTerminators/register'
import 'monaco-editor/features/wordOperations/register'
import EditorWorker from 'monaco-editor/editor/editor.worker?worker'
import { FUNCTIONS } from '@shared/functions'
import { assignedNames, blocks, indent, KEYWORDS, lexLine, START, type LineState } from '@shared/lexer'
import { code, color } from '../theme'

self.MonacoEnvironment = { getWorker: () => new EditorWorker() }

class State implements monaco.languages.IState {
  constructor(readonly at: LineState) {}
  clone(): State { return new State(this.at) }
  equals(o: monaco.languages.IState): boolean { return o instanceof State && o.at.block === this.at.block && o.at.stack === this.at.stack && o.at.more === this.at.more }
}
monaco.languages.register({ id: 'matlab', extensions: ['.m'] })
monaco.languages.setTokensProvider('matlab', {
  getInitialState: () => new State(START),
  tokenize: (line, state) => {
    const r = lexLine(line, (state as State).at), tokens: monaco.languages.IToken[] = []
    let end = 0
    for (const t of r.tokens) { if (t.start > end) tokens.push({ startIndex: end, scopes: '' }); tokens.push({ startIndex: t.start, scopes: t.type }); end = t.end }
    if (end < line.length || !line.length) tokens.push({ startIndex: end, scopes: '' })
    return { tokens, endState: new State(r.state) }
  }
})
const OPEN = 'if|for|parfor|while|switch|case|otherwise|else|elseif|try|catch|function'
monaco.languages.setLanguageConfiguration('matlab', {
  comments: { lineComment: '%', blockComment: ['%{', '%}'] },
  brackets: [['(', ')'], ['[', ']'], ['{', '}']],
  // ' is missing on purpose: after a name or a bracket it means transpose and must not be doubled
  autoClosingPairs: [{ open: '(', close: ')' }, { open: '[', close: ']' }, { open: '{', close: '}' }, { open: '"', close: '"', notIn: ['string', 'comment'] }],
  surroundingPairs: [{ open: '(', close: ')' }, { open: '[', close: ']' }, { open: '{', close: '}' }, { open: "'", close: "'" }, { open: '"', close: '"' }],
  wordPattern: /[A-Za-z_]\w*|\d+(?:\.\d+)?/,
  indentationRules: { increaseIndentPattern: new RegExp(`^\\s*(?:${OPEN})\\b(?!.*\\bend\\s*;?\\s*(?:%.*)?$)`), decreaseIndentPattern: /^\s*(?:end|else|elseif|case|otherwise|catch)\b/ }
})
monaco.languages.registerFoldingRangeProvider('matlab', { provideFoldingRanges: m => blocks(m.getValue()).closed.filter(b => b.end > b.line).map(b => ({ start: b.line, end: b.end })) })

const c = (h: string): string => h.slice(1)
/** Display name: Wait4usLab Dark. Monaco only allows letters, digits and dashes in the id. */
export const THEME = 'wait4uslab-dark'
monaco.editor.defineTheme(THEME, {
  base: 'vs-dark', inherit: true,
  rules: [
    { token: 'keyword', foreground: c(code.keyword), fontStyle: 'bold' }, { token: 'function', foreground: c(code.function), fontStyle: 'bold' }, { token: 'object', foreground: c(code.object) },
    { token: 'number', foreground: c(code.number) }, { token: 'string', foreground: c(code.string) },
    { token: 'comment', foreground: c(code.comment), fontStyle: 'italic' }, { token: 'identifier', foreground: c(code.variable) }, { token: 'delimiter', foreground: c(code.operator) }
  ],
  colors: {
    'editor.background': color.editor, 'editor.foreground': code.variable, 'editorGutter.background': color.editor,
    'editorLineNumber.foreground': color.lineNumber, 'editorLineNumber.activeForeground': color.lineNumber,
    'editor.lineHighlightBackground': color.activeLine, 'editor.lineHighlightBorder': '#00000000', 'editorCursor.foreground': '#ffffff',
    'editor.selectionBackground': '#4a5a6e', 'editor.inactiveSelectionBackground': '#3d4753', 'editor.findMatchBackground': '#6b5f35', 'editor.findMatchHighlightBackground': '#4d482f',
    'editorBracketMatch.background': '#4a4d54', 'editorBracketMatch.border': '#00000000',
    'editorWidget.background': color.top, 'editorWidget.border': color.line, 'widget.shadow': '#00000000', 'input.background': color.editor, 'input.border': color.thin,
    'editorSuggestWidget.background': color.top, 'editorSuggestWidget.border': color.line, 'editorSuggestWidget.selectedBackground': color.selected, 'editorSuggestWidget.highlightForeground': color.accent, 'editorSuggestWidget.focusHighlightForeground': color.accent,
    'editorHoverWidget.background': color.top, 'editorHoverWidget.border': color.line, 'menu.background': color.top, 'menu.border': color.line, 'menu.selectionBackground': color.selected,
    'editorError.foreground': color.bad, 'editorWarning.foreground': color.warn, 'focusBorder': color.accent, 'textLink.foreground': color.accent, 'textCodeBlock.background': color.editor,
    'scrollbarSlider.background': '#5a5d6366', 'scrollbarSlider.hoverBackground': '#6a6d7399', 'scrollbarSlider.activeBackground': '#7a7d83aa', 'editorOverviewRuler.border': '#00000000'
  }
})

export const completion = { enabled: true }
const K = monaco.languages.CompletionItemKind, SNIPPET = monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet
const SNIPPETS: [string, string, string][] = [
  ['for', 'sayaçlı döngü', 'for ${1:k} = ${2:1}:${3:n}\n\t$0\nend'], ['while', 'koşullu döngü', 'while ${1:kosul}\n\t$0\nend'],
  ['if', 'koşul', 'if ${1:kosul}\n\t$0\nend'], ['ifelse', 'koşul ve aksi', 'if ${1:kosul}\n\t$2\nelse\n\t$0\nend'],
  ['switch', 'değere göre seçim', 'switch ${1:x}\n\tcase ${2:1}\n\t\t$0\n\totherwise\nend'], ['function', 'fonksiyon iskeleti', 'function ${1:y} = ${2:ad}(${3:x})\n\t$0\nend']
]
monaco.languages.registerCompletionItemProvider('matlab', {
  provideCompletionItems(model, pos) {
    if (!completion.enabled) return { suggestions: [] }
    const w = model.getWordUntilPosition(pos), before = model.getLineContent(pos.lineNumber).slice(0, w.startColumn - 1), range = new monaco.Range(pos.lineNumber, w.startColumn, pos.lineNumber, w.endColumn)
    if (!w.word || /[\w)\]}]\.$/.test(before)) return { suggestions: [] }
    // the name under the cursor is only a variable if it also gets its value somewhere else
    const own = assignedNames(model.getLinesContent().map((l, n) => (n + 1 === pos.lineNumber ? '' : l)).join('\n')), taken = new Set(own)
    return {
      suggestions: [
        ...own.map(n => ({ label: n, kind: K.Variable, detail: 'değişken', insertText: n, range, sortText: '0' + n })),
        ...SNIPPETS.map(([label, detail, insertText]) => ({ label, kind: K.Snippet, detail, insertText, insertTextRules: SNIPPET, range, sortText: '1' + label })),
        ...FUNCTIONS.filter(f => !taken.has(f.name)).map(f => ({ label: f.name, kind: K.Function, detail: f.tr, documentation: f.usage, insertText: f.name, range, sortText: '2' + f.name })),
        ...[...KEYWORDS].filter(k => !SNIPPETS.some(s => s[0] === k)).map(k => ({ label: k, kind: K.Keyword, insertText: k, range, sortText: '3' + k }))
      ]
    }
  }
})
monaco.languages.registerDocumentFormattingEditProvider('matlab', { provideDocumentFormattingEdits: (m, o) => [{ range: m.getFullModelRange(), text: indent(m.getValue(), o.tabSize) }] })

export { monaco }

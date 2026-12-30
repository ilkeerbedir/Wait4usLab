import { accessSync, constants, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import { extname, join, normalize, sep } from 'node:path'
import { app, BrowserWindow, dialog, ipcMain, Menu, nativeTheme, protocol, screen, session, shell } from 'electron'
import { isAnswerType, TARGET_URL, type Boot, type CheckResult, type EngineInfo, type Pack, type Reveal, type RunResult, type Settings } from '@shared/types'
import { dayKey, Db } from './db'
import type { Checks } from '../judge/selftest'
import { JudgeClient } from './judge'
import { Packs } from './packs'

const WIN = process.platform === 'win32'
const DEV = process.env.ELECTRON_RENDERER_URL
app.setName('Wait4usLab')
if (process.env.W4U_DATA) app.setPath('userData', process.env.W4U_DATA) // separate data folder for tests

// The interface is served from its own secure scheme instead of file://
protocol.registerSchemesAsPrivileged([{ scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true, codeCache: true } }])
if (!app.requestSingleInstanceLock()) app.quit()

const MIME: Record<string, string> = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.wasm': 'application/wasm', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf', '.svg': 'image/svg+xml' }
const CSP = "default-src 'none'; script-src 'self' 'wasm-unsafe-eval'; worker-src 'self'; style-src 'self' 'unsafe-inline'; font-src 'self' data:; img-src 'self' data:; connect-src 'self'; base-uri 'none'; form-action 'none'"

const resource = (...p: string[]): string => (app.isPackaged ? join(process.resourcesPath, ...p) : join(app.getAppPath(), ...p))
const shared = (...p: string[]): string => join(process.env.ProgramData ?? 'C:\\ProgramData', 'Wait4usLab', ...p)

/** Octave warns about folders with non-ASCII letters, so its working folder moves away from user names like "İlker". */
function buildDir(): string {
  const own = join(app.getPath('userData'), 'build')
  if (!WIN || /^[\x20-\x7e]*$/.test(own)) return own
  try { mkdirSync(shared('build'), { recursive: true }); accessSync(shared('build'), constants.W_OK); return shared('build') } catch { return own }
}

/** The only pages the app opens in the browser, besides the linked problems. */
const PAGES = ['https://octave.org/download', 'https://www.mathworks.com/downloads/']

let win: BrowserWindow | null = null
const send = (channel: string, data: unknown): void => { if (win && !win.isDestroyed()) win.webContents.send(channel, data) }

app.whenReady().then(() => {
  nativeTheme.themeSource = 'dark'
  Menu.setApplicationMenu(null)
  // the spell checker would try to download dictionaries, but this app works offline
  session.defaultSession.setSpellCheckerLanguages([]); session.defaultSession.setSpellCheckerEnabled(false)

  const data = app.getPath('userData'), file = join(data, 'wait4uslab.db'), build = buildDir()
  mkdirSync(data, { recursive: true })
  try { rmSync(build, { recursive: true, force: true }) } catch { /* left over from an earlier start and still in use */ }
  const db = new Db(file), packs = new Packs(resource('packs'), join(data, 'packs'))
  let engine: EngineInfo | null = null

  const judge = new JudgeClient(
    join(import.meta.dirname, 'judge.js'), { build, server: resource('engine', 'w4u_server.m'), memory: join(data, 'engine.json') },
    e => { if (e.type === 'engine') { engine = e.info; send('engine', e.info) } else send('selftest', e.progress) }, () => void detect(false)
  )
  const detect = async (again = true): Promise<EngineInfo | null> => {
    const { engine: kind, matlabPath, octavePath } = db.settings()
    await judge.ask({ op: 'detect', settings: { engine: kind, matlabPath, octavePath }, again }).catch(() => {})
    return engine
  }
  judge.start()
  void detect(false)

  const boot = (): Boot => {
    db.finishContests(false)
    return {
      packs: packs.packs.map(p => ({ id: p.id, title: p.title, builtin: p.builtin, count: p.topics.reduce((n, t) => n + t.questions.length, 0) })),
      courses: packs.courses, curriculum: packs.curriculum, lessons: packs.lessons, questions: packs.publicList(), states: db.states(), settings: db.settings(),
      workspaces: db.workspaces(), contests: db.contests(), packErrors: packs.errors, dataDir: data, version: app.getVersion()
    }
  }
  const question = (id: string) => { const q = packs.get(id); if (!q) throw new Error('Soru bulunamadı: ' + id); return q }
  /** Hints and solutions stay closed while the question is part of a running contest. */
  const inContest = (id: string): boolean => !!db.activeContest()?.entries.some(e => e.question === id)
  const reveal = (id: string): Reveal | null => (db.state(id).solvedAt && !inContest(id) ? { why: question(id).why, solution: question(id).solution ?? null } : null)

  const api: Record<string, (...a: any[]) => unknown> = {
    boot,
    engine: () => engine,
    detect: () => detect(),
    pickEngine: async (kind: 'matlab' | 'octave') => {
      const r = await dialog.showOpenDialog(win!, { title: kind === 'matlab' ? 'matlab.exe dosyasını seç (bin klasöründe)' : 'octave-cli.exe dosyasını seç (mingw64\\bin klasöründe)', properties: ['openFile'], filters: WIN ? [{ name: kind === 'matlab' ? 'MATLAB' : 'Octave', extensions: ['exe'] }] : [] })
      if (r.canceled) return null
      db.setSettings({ engine: kind, [kind === 'matlab' ? 'matlabPath' : 'octavePath']: r.filePaths[0] })
      void detect()
      return db.settings()
    },
    openPage: (url: string) => { if (PAGES.includes(url)) return shell.openExternal(url) },
    selfTest: async () => {
      const r = await dialog.showSaveDialog(win!, { title: 'Raporun yeri', defaultPath: join(app.getPath('documents'), `Wait4usLab-motor-raporu-${dayKey()}.txt`), filters: [{ name: 'Metin', extensions: ['txt'] }] })
      if (r.canceled || !r.filePath) return {}
      const samples = (JSON.parse(readFileSync(resource('docs', 'ornek-paket.json'), 'utf8')) as Pack).topics.flatMap(t => t.questions)
      const checks = JSON.parse(readFileSync(resource('packs', 'checks', 'checks.json'), 'utf8')) as Checks
      try {
        const x = await judge.ask<{ text: string; failed: number }>({ op: 'selftest', input: { questions: packs.packs.filter(p => p.builtin).flatMap(p => p.topics).flatMap(t => t.questions), samples, checks, lessons: packs.lessons, appVersion: app.getVersion() } })
        writeFileSync(r.filePath, x.text.replace(/\n/g, WIN ? '\r\n' : '\n'))
        return { path: r.filePath, failed: x.failed }
      } catch (e) { return { error: (e as Error).message } }
    },
    setSettings: (p: Partial<Settings>) => { db.setSettings(p); return db.settings() },
    draft: (ws: string, id: string) => db.draft(ws, id),
    saveDraft: (ws: string, id: string, code: string) => db.saveDraft(ws, id, code.slice(0, 500_000)),
    note: (id: string) => db.note(id),
    notes: () => db.notes(),
    saveNote: (id: string, body: string) => db.saveNote(id, body.slice(0, 200_000)),
    bookmark: (id: string) => db.toggleBookmark(id),
    hint: (id: string, n: number) => (inContest(id) ? { text: null, state: db.state(id) } : { text: question(id).hints[n - 1] ?? null, state: db.useHint(id, n) }),
    hints: (id: string) => (inContest(id) ? [] : question(id).hints.slice(0, db.state(id).hints)),
    reveal,
    answer: (id: string, text: string) => {
      const ok = packs.checkAnswer(question(id), text)
      const state = db.attempt(id, packs.topicOf(id)!, ok ? 'Accepted' : 'Wrong Answer', 0, text)
      return { ok, state, reveal: reveal(id) }
    },
    check: async (id: string, code: string) => {
      const result = await judge.ask<CheckResult>({ op: 'check', question: question(id), code })
      db.contestAttempt(id, result.verdict)
      const state = db.attempt(id, packs.topicOf(id)!, result.verdict, result.timeMs, null)
      return { result, state, reveal: reveal(id), contests: db.contests() }
    },
    run: (id: string, code: string) => judge.ask<RunResult>({ op: 'run', question: packs.get(id), code }),
    stop: () => judge.ask({ op: 'stop' }),
    openTarget: (url: string) => { if (TARGET_URL.test(url)) return shell.openExternal(url) },
    study: (sec: number, id: string | null) => { if (sec > 0 && sec <= 60) db.addStudy(Math.round(sec), id && packs.get(id) ? id : null) },
    stats: () => db.stats(packs.ids()),
    addWorkspace: (n: string) => { const name = n.trim().slice(0, 24); if (name) db.addWorkspace(name); return db.workspaces() },
    removeWorkspace: (n: string) => { db.removeWorkspace(n); return db.workspaces() },
    startContest: (minutes: number, ids: string[]) => {
      const ok = ids.filter(i => { const q = packs.get(i); return q && !isAnswerType(q.type) }).slice(0, 12)
      if (ok.length && minutes >= 5 && minutes <= 600 && !db.activeContest()) db.startContest(Math.round(minutes), ok)
      return db.contests()
    },
    finishContest: () => { db.finishContests(true); return db.contests() },
    contests: () => { db.finishContests(false); return db.contests() },
    addPack: async () => {
      const r = await dialog.showOpenDialog(win!, { title: 'Soru paketi seç', properties: ['openFile'], filters: [{ name: 'Soru paketi', extensions: ['json'] }] })
      return r.canceled ? {} : { error: packs.add(r.filePaths[0]), boot: boot() }
    },
    removePack: (id: string) => { packs.remove(id); return boot() },
    exportData: async () => {
      const r = await dialog.showSaveDialog(win!, { title: 'Verileri dışa aktar', defaultPath: join(app.getPath('documents'), `Wait4usLab-${dayKey()}.json`), filters: [{ name: 'Wait4usLab yedeği', extensions: ['json'] }] })
      if (r.canceled || !r.filePath) return {}
      try { writeFileSync(r.filePath, db.exportJson()); return { path: r.filePath } } catch (e) { return { error: 'Dosya yazılamadı: ' + (e as Error).message } }
    },
    importData: async () => {
      const r = await dialog.showOpenDialog(win!, { title: 'Yedek seç', properties: ['openFile'], filters: [{ name: 'Wait4usLab yedeği', extensions: ['json'] }] })
      if (r.canceled) return {}
      mkdirSync(join(data, 'backups'), { recursive: true })
      const backup = join(data, 'backups', `${dayKey()}-${Date.now()}.db`)
      db.backupTo(backup)
      const error = db.importJson(readFileSync(r.filePaths[0], 'utf8'))
      return error ? { error } : { boot: boot(), path: backup }
    },
    openData: () => shell.openPath(data),
    fullscreen: () => { if (win) win.setFullScreen(!win.isFullScreen()) }
  }
  ipcMain.handle('api', (e, name: string, args: unknown[]) => {
    if (e.senderFrame !== win?.webContents.mainFrame) throw new Error('Call not allowed')
    if (!Object.hasOwn(api, name)) throw new Error('Unknown call: ' + name)
    return api[name](...args)
  })

  const root = join(import.meta.dirname, '../renderer')
  protocol.handle('app', async req => {
    const path = decodeURIComponent(new URL(req.url).pathname), file = normalize(join(root, path === '/' ? 'index.html' : path))
    const type = MIME[extname(file)]
    if (!type || !file.startsWith(root + sep)) return new Response('', { status: 404 })
    try { return new Response(new Uint8Array(await readFile(file)), { headers: { 'content-type': type, 'content-security-policy': CSP } }) } catch { return new Response('', { status: 404 }) }
  })

  const saved = db.settings().window
  const visible = saved?.x !== undefined && saved.y !== undefined && screen.getAllDisplays().some(d => saved.x! >= d.bounds.x - 50 && saved.x! < d.bounds.x + d.bounds.width - 100 && saved.y! >= d.bounds.y - 50 && saved.y! < d.bounds.y + d.bounds.height - 100)
  win = new BrowserWindow({
    width: saved?.width ?? 1440, height: saved?.height ?? 900, ...(visible ? { x: saved!.x, y: saved!.y } : {}),
    minWidth: 960, minHeight: 600, show: false, backgroundColor: '#1d1f23', title: 'Wait4usLab', icon: resource('build', 'icon.png'),
    webPreferences: { preload: join(import.meta.dirname, '../preload/index.js'), contextIsolation: true, sandbox: true, nodeIntegration: false, spellcheck: false }
  })
  win.once('ready-to-show', () => { if (!saved || saved.maximized) win?.maximize(); win?.show() })
  win.on('close', () => { const b = win!.getNormalBounds(); db.setSettings({ window: { ...b, maximized: win!.isMaximized() } }) })
  win.on('closed', () => { win = null })
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }))
  win.webContents.on('will-navigate', e => e.preventDefault())
  win.webContents.session.setPermissionRequestHandler((_w, p, cb) => cb(p === 'clipboard-sanitized-write'))
  void win.loadURL(DEV ?? 'app://main/')

  app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus() } })
  app.on('window-all-closed', () => app.quit())
  let closing = false
  app.on('before-quit', e => { if (closing) return; closing = true; e.preventDefault(); void judge.close().finally(() => app.quit()) })
  app.on('quit', () => db.close())
})

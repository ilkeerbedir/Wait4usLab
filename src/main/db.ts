import { DatabaseSync } from 'node:sqlite'
import { DEFAULT_SETTINGS, type Contest, type Note, type QuestionState, type Settings, type Stats, type Verdict } from '@shared/types'

// Never edit a released step, only append.
const MIGRATIONS = [`
  CREATE TABLE settings(key TEXT PRIMARY KEY, value TEXT NOT NULL);
  CREATE TABLE workspaces(name TEXT PRIMARY KEY, created INTEGER NOT NULL);
  CREATE TABLE drafts(workspace TEXT NOT NULL, question TEXT NOT NULL, code TEXT NOT NULL, updated INTEGER NOT NULL, PRIMARY KEY(workspace, question));
  CREATE TABLE notes(question TEXT PRIMARY KEY, body TEXT NOT NULL, updated INTEGER NOT NULL);
  CREATE TABLE state(question TEXT PRIMARY KEY, solved_at INTEGER, first_try INTEGER NOT NULL DEFAULT 0, wrong INTEGER NOT NULL DEFAULT 0,
    hints INTEGER NOT NULL DEFAULT 0, bookmarked INTEGER NOT NULL DEFAULT 0, box INTEGER, due TEXT, answer TEXT, solve_seconds INTEGER, last_verdict TEXT);
  CREATE TABLE attempts(id INTEGER PRIMARY KEY, question TEXT NOT NULL, topic TEXT NOT NULL, at INTEGER NOT NULL, day TEXT NOT NULL, verdict TEXT NOT NULL, time_ms INTEGER);
  CREATE INDEX attempts_q ON attempts(question);
  CREATE TABLE study(day TEXT PRIMARY KEY, seconds INTEGER NOT NULL);
  CREATE TABLE time_spent(question TEXT PRIMARY KEY, seconds INTEGER NOT NULL);
  CREATE TABLE contests(id INTEGER PRIMARY KEY, started INTEGER NOT NULL, minutes INTEGER NOT NULL, ended INTEGER, entries TEXT NOT NULL);
  INSERT INTO workspaces VALUES('main', 0);
`]
const TABLES = ['settings', 'workspaces', 'drafts', 'notes', 'state', 'attempts', 'study', 'time_spent', 'contests']
/** Settings that belong to one computer and are not carried over by an import. */
const LOCAL = ['engine', 'matlabPath', 'octavePath', 'window']
const APP = 'Wait4usLab'

/** A question answered wrongly comes back after this many days. */
export const REVIEW_DAYS = [1, 3, 7, 21]

export const dayKey = (d = new Date(), plus = 0): string => {
  const x = new Date(d); x.setDate(x.getDate() + plus)
  return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`
}

type Row = Record<string, any>

export class Db {
  private db: DatabaseSync
  constructor(private file: string) {
    this.db = new DatabaseSync(file)
    this.db.exec('PRAGMA journal_mode=WAL; PRAGMA synchronous=NORMAL;')
    const v = this.get('PRAGMA user_version')!.user_version as number
    for (let i = v; i < MIGRATIONS.length; i++) this.db.exec(`BEGIN; ${MIGRATIONS[i]} PRAGMA user_version=${i + 1}; COMMIT;`)
  }
  private get(sql: string, ...a: any[]): Row | undefined { return this.db.prepare(sql).get(...a) as Row | undefined }
  private all(sql: string, ...a: any[]): Row[] { return this.db.prepare(sql).all(...a) as Row[] }
  private run(sql: string, ...a: any[]): void { this.db.prepare(sql).run(...a) }
  close(): void { this.db.close() }

  settings(): Settings {
    const s: Record<string, unknown> = { ...DEFAULT_SETTINGS }
    for (const r of this.all('SELECT key, value FROM settings')) if (r.key in s) s[r.key] = JSON.parse(r.value)
    return s as unknown as Settings
  }
  setSettings(patch: Partial<Settings>): void {
    for (const [k, v] of Object.entries(patch)) if (k in DEFAULT_SETTINGS) this.run('INSERT INTO settings VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value', k, JSON.stringify(v))
  }

  workspaces(): string[] { return this.all('SELECT name FROM workspaces ORDER BY created').map(r => r.name) }
  addWorkspace(name: string): void { this.run('INSERT OR IGNORE INTO workspaces VALUES(?,?)', name, Date.now()) }
  removeWorkspace(name: string): void { if (name === 'main') return; this.run('DELETE FROM drafts WHERE workspace=?', name); this.run('DELETE FROM workspaces WHERE name=?', name) }

  draft(ws: string, q: string): string | null { return this.get('SELECT code FROM drafts WHERE workspace=? AND question=?', ws, q)?.code ?? null }
  saveDraft(ws: string, q: string, code: string): void {
    this.run('INSERT INTO drafts VALUES(?,?,?,?) ON CONFLICT(workspace, question) DO UPDATE SET code=excluded.code, updated=excluded.updated', ws, q, code, Date.now())
  }
  note(q: string): string { return this.get('SELECT body FROM notes WHERE question=?', q)?.body ?? '' }
  notes(): Note[] { return this.all("SELECT question, body, updated FROM notes WHERE TRIM(body)<>'' ORDER BY updated DESC") as Note[] }
  saveNote(q: string, body: string): void { this.run('INSERT INTO notes VALUES(?,?,?) ON CONFLICT(question) DO UPDATE SET body=excluded.body, updated=excluded.updated', q, body, Date.now()) }

  private toState(r: Row): QuestionState {
    return { solvedAt: r.solved_at, firstTry: !!r.first_try, wrong: r.wrong, hints: r.hints, bookmarked: !!r.bookmarked, due: r.due, answer: r.answer, lastVerdict: r.last_verdict }
  }
  states(): Record<string, QuestionState> { return Object.fromEntries(this.all('SELECT * FROM state').map(r => [r.question, this.toState(r)])) }
  state(q: string): QuestionState {
    this.run('INSERT OR IGNORE INTO state(question) VALUES(?)', q)
    return this.toState(this.get('SELECT * FROM state WHERE question=?', q)!)
  }
  toggleBookmark(q: string): QuestionState { this.state(q); this.run('UPDATE state SET bookmarked=1-bookmarked WHERE question=?', q); return this.state(q) }
  useHint(q: string, n: number): QuestionState { this.state(q); this.run('UPDATE state SET hints=MAX(hints,?) WHERE question=? AND solved_at IS NULL', n, q); return this.state(q) }

  /** Records one attempt: solved at the first try? due for review? A syntax error does not count as wrong. */
  attempt(q: string, topic: string, verdict: Verdict, timeMs: number, answer: string | null): QuestionState {
    const s = this.state(q), today = dayKey()
    this.run('INSERT INTO attempts(question,topic,at,day,verdict,time_ms) VALUES(?,?,?,?,?,?)', q, topic, Date.now(), today, verdict, timeMs)
    this.run('UPDATE state SET last_verdict=? WHERE question=?', verdict, q)
    if (verdict === 'Syntax Error') return this.state(q)
    const box: number | null = this.get('SELECT box FROM state WHERE question=?', q)!.box
    if (verdict !== 'Accepted') {
      this.run('UPDATE state SET wrong=wrong+1, box=0, due=? WHERE question=?', dayKey(new Date(), REVIEW_DAYS[0]), q)
    } else {
      if (s.solvedAt === null) {
        const spent = this.get('SELECT seconds FROM time_spent WHERE question=?', q)?.seconds ?? 0
        this.run('UPDATE state SET solved_at=?, first_try=?, answer=?, solve_seconds=? WHERE question=?', Date.now(), s.wrong === 0 && s.hints === 0 ? 1 : 0, answer, spent, q)
        if (box === null && s.hints > 0) this.run('UPDATE state SET box=0, due=? WHERE question=?', dayKey(new Date(), REVIEW_DAYS[0]), q)
      }
      // a due review moves on to the next interval, after four successful ones the question leaves the list
      if (box !== null && s.due !== null && s.due <= today) {
        const next = box + 1
        this.run('UPDATE state SET box=?, due=? WHERE question=?', next < REVIEW_DAYS.length ? next : null, next < REVIEW_DAYS.length ? dayKey(new Date(), REVIEW_DAYS[next]) : null, q)
      }
    }
    return this.state(q)
  }

  addStudy(seconds: number, question: string | null): void {
    this.run('INSERT INTO study VALUES(?,?) ON CONFLICT(day) DO UPDATE SET seconds=seconds+excluded.seconds', dayKey(), seconds)
    if (question) this.run('INSERT INTO time_spent VALUES(?,?) ON CONFLICT(question) DO UPDATE SET seconds=seconds+excluded.seconds', question, seconds)
  }

  stats(known: Set<string>): Stats {
    const st = this.states(), solved = Object.keys(st).filter(id => known.has(id) && st[id].solvedAt), days: Stats['days'] = {}
    const day = (d: string): Stats['days'][string] => (days[d] ??= { seconds: 0, solved: 0, attempts: 0 })
    for (const r of this.all('SELECT * FROM study')) day(r.day).seconds = r.seconds
    for (const r of this.all("SELECT day, COUNT(*) n FROM attempts WHERE verdict<>'Syntax Error' GROUP BY day")) day(r.day).attempts = r.n
    for (const id of solved) day(dayKey(new Date(st[id].solvedAt!))).solved++
    const topics: Stats['topics'] = Object.fromEntries(this.all("SELECT topic, COUNT(*) n, SUM(verdict='Accepted') ok FROM attempts WHERE verdict<>'Syntax Error' GROUP BY topic").map(r => [r.topic, { attempts: r.n as number, accepted: r.ok as number }]))
    const all = Object.values(topics), monday = -((new Date().getDay() + 6) % 7)
    let week = 0
    for (let i = monday; i <= 0; i++) week += days[dayKey(new Date(), i)]?.seconds ?? 0
    return {
      attempts: all.reduce((n, t) => n + t.attempts, 0), accepted: all.reduce((n, t) => n + t.accepted, 0), firstTry: solved.filter(i => st[i].firstTry).length,
      totalSeconds: Object.values(days).reduce((a, d) => a + d.seconds, 0), todaySeconds: days[dayKey()]?.seconds ?? 0, weekSeconds: week,
      averageSolveSeconds: this.get('SELECT AVG(solve_seconds) a FROM state WHERE solve_seconds>0')?.a ?? null, days, topics
    }
  }

  // --- contests ---
  contests(): Contest[] { return this.all('SELECT * FROM contests ORDER BY id DESC').map(r => ({ id: r.id, startedAt: r.started, minutes: r.minutes, endedAt: r.ended, entries: JSON.parse(r.entries) })) }
  startContest(minutes: number, questions: string[]): void {
    this.run('INSERT INTO contests(started, minutes, entries) VALUES(?,?,?)', Date.now(), minutes, JSON.stringify(questions.map(question => ({ question, wrong: 0, solvedAt: null }))))
  }
  activeContest(): Contest | null { return this.contests().find(c => c.endedAt === null && Date.now() < c.startedAt + c.minutes * 60000) ?? null }
  finishContests(force: boolean): void {
    for (const c of this.contests()) {
      const end = c.startedAt + c.minutes * 60000
      if (c.endedAt === null && (force || Date.now() >= end)) this.run('UPDATE contests SET ended=? WHERE id=?', Math.min(end, Date.now()), c.id)
    }
  }
  contestAttempt(q: string, verdict: Verdict): void {
    const c = this.activeContest(), e = c?.entries.find(e => e.question === q)
    if (!c || !e || e.solvedAt !== null || verdict === 'Syntax Error') return
    if (verdict === 'Accepted') e.solvedAt = Date.now(); else e.wrong++
    if (c.entries.every(e => e.solvedAt !== null)) this.run('UPDATE contests SET ended=? WHERE id=?', Date.now(), c.id)
    this.run('UPDATE contests SET entries=? WHERE id=?', JSON.stringify(c.entries), c.id)
  }

  // --- export and import ---
  exportJson(): string {
    const tables = Object.fromEntries(TABLES.map(t => [t, this.all(`SELECT * FROM ${t}`)]))
    return JSON.stringify({ app: APP, schema: MIGRATIONS.length, exportedAt: new Date().toISOString(), tables })
  }
  /** Replaces all data. Everything happens in one transaction, a bad file changes nothing. */
  importJson(json: string): string | null {
    let d: { app?: string; schema?: number; tables?: Record<string, Row[]> }
    try { d = JSON.parse(json) } catch { return 'Dosya geçerli bir JSON değil.' }
    if (d?.app !== APP || !d.tables) return 'Bu dosya Wait4usLab yedeği değil.'
    if ((d.schema ?? 0) > MIGRATIONS.length) return 'Bu yedek daha yeni bir sürümle alınmış. Önce uygulamayı güncelle.'
    const local = this.settings()
    this.db.exec('BEGIN')
    try {
      for (const t of TABLES) {
        const cols = new Set(this.all(`PRAGMA table_info(${t})`).map(c => c.name as string))
        this.run(`DELETE FROM ${t}`)
        for (const row of d.tables[t] ?? []) {
          const keys = Object.keys(row).filter(k => cols.has(k))
          this.run(`INSERT INTO ${t}(${keys.join(',')}) VALUES(${keys.map(() => '?').join(',')})`, ...keys.map(k => row[k]))
        }
      }
      this.run("INSERT OR IGNORE INTO workspaces VALUES('main', 0)")
      this.setSettings(Object.fromEntries(LOCAL.map(k => [k, local[k as keyof Settings]])))
      this.db.exec('COMMIT')
      return null
    } catch (e) { this.db.exec('ROLLBACK'); return 'Yedek okunamadı, hiçbir şey değiştirilmedi: ' + (e as Error).message }
  }
  backupTo(path: string): void { this.run('VACUUM INTO ?', path) }
  get path(): string { return this.file }
}

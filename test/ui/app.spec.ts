import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { _electron, expect, test, type ElectronApplication, type Page } from '@playwright/test'

let app: ElectronApplication, w: Page
const data = mkdtempSync(join(tmpdir(), 'w4u-ui-')), errors: string[] = []
const SHOTS = process.env.SHOTS
const topics = ['temeller', 'programlama', 'grafik', 'sayisal', 'muhendislik'].flatMap(f => JSON.parse(readFileSync(`packs/${f}.json`, 'utf8')).topics as { id: string; questions: { id: string; title: string; solution: string; type: string; extra?: boolean }[] }[])
const pack = topics.flatMap(t => t.questions), path = (id: string) => topics.find(t => t.id === id)!.questions.filter(q => !q.extra), vectors = path('vektorler')
const solution = (id: string): string => pack.find(q => q.id === id)!.solution

async function launch(extra: Record<string, string> = {}, folder = data): Promise<void> {
  const env = { ...process.env, W4U_DATA: folder, ...extra } as Record<string, string>
  delete env.NODE_OPTIONS
  app = await _electron.launch({ args: [resolve('.'), '--no-sandbox', ...(SHOTS ? ['--force-device-scale-factor=1.35'] : [])], env })
  w = await app.firstWindow()
  w.on('pageerror', e => errors.push(e.message))
  w.on('console', m => { if (m.type() === 'error') errors.push(m.text()) })
  await size(1175, 735)
  await expect(w.locator('.status')).not.toContainText('hazırlanıyor', { timeout: 60_000 })
}
const size = (x: number, y: number): Promise<void> => app.evaluate(({ BrowserWindow }, [x, y]) => { const b = BrowserWindow.getAllWindows()[0]; b.unmaximize(); b.setMinimumSize(640, 400); b.setContentSize(x, y) }, [x, y])
const shot = async (n: string): Promise<void> => { if (SHOTS) { await w.mouse.move(5, 5); await w.waitForTimeout(300); await w.screenshot({ path: join(SHOTS, n + '.png') }) } }
const term = (): ReturnType<Page['locator']> => w.locator('.xterm-rows')
const code = (): ReturnType<Page['locator']> => w.locator('.monaco .view-lines')
const paste = async (text: string): Promise<void> => {
  await code().click(); await w.keyboard.press('Control+A')
  await app.evaluate(({ clipboard }, t) => clipboard.writeText(t), text)
  await w.keyboard.press('Control+V'); await w.keyboard.press('Control+Home')
}
const page = async (name: string): Promise<void> => { if (await w.locator('.work').isVisible()) await w.locator('.brand').click(); await w.locator('.side').getByRole('button', { name }).click() }
const topic = async (t: string): Promise<void> => { await page('Müfredat'); await w.locator('tr').filter({ has: w.getByText(t, { exact: true }) }).getByRole('button', { name: /Başla|Devam et|Ek alıştırma|Tekrar aç/ }).click(); await expect(code()).toBeVisible() }
const pick = async (t: string): Promise<void> => { await w.getByRole('button', { name: 'Soru listesi' }).click(); await w.locator('.top .pick button', { hasText: t }).click() }
const checkIt = (): Promise<void> => w.getByRole('button', { name: 'Kontrol et' }).click()
const answerDialog = (f: string): Promise<void> => app.evaluate(({ dialog }, f) => { dialog.showOpenDialog = (async () => ({ canceled: false, filePaths: [f] })) as never; dialog.showSaveDialog = (async () => ({ canceled: false, filePath: f })) as never }, f)

test.describe.configure({ mode: 'serial' })
test.beforeAll(() => launch())
test.afterAll(async () => { await app.close() })

test('question screen carries the parts of the reference', async () => {
  await shot('home-empty')
  expect(await w.title()).toBe('Wait4usLab')
  await topic('Vektörler'); await expect(w.locator('.meta')).toHaveText(`01 / ${vectors.length}•Kolay`)
  await pick('Çift sayılar')
  await expect(w.locator('.task h1')).toHaveText('Çift sayılar'); await expect(w.locator('.file')).toHaveText('main.m')
  await expect(w.locator('.status')).toHaveText(/^Satır 3, Sütun 1Boşluklar: 4UTF-8(Octave \d+\.\d+|MATLAB R20\d\d[ab])$/)
  await expect(w.locator('.top')).toContainText('MATLAB Temelleri/Vektörler')
  await expect(term()).toContainText(/(Octave|MATLAB) .* hazır\./)
  await expect(term()).toContainText('❯  ~/Wait4usLab')
  await expect(w.locator('.bottom [role=tab]')).toHaveText(['Terminal', 'Değişkenler'])
  await w.waitForTimeout(500); await shot('main')
})

test('running shows the output and the variables', async () => {
  await paste("cift = 2:2:n\nad = 'ışık';\n")
  await w.keyboard.press('Control+Enter')
  await expect(term()).toContainText('cift ='); await expect(term()).toContainText('Süre:')
  // the first line is already above the visible rows
  await w.locator('.term').hover(); await w.mouse.wheel(0, -200); await expect(term()).toContainText('Hazır değişkenler: n = 10;'); await w.mouse.wheel(0, 400); await expect(term()).toContainText('Süre:')
  await shot('run')
  await w.getByRole('tab', { name: 'Değişkenler' }).click()
  await expect(w.locator('.bottom tbody tr')).toHaveText(["ad1x6char'ışık'", 'cift1x5double[2 4 6 8 10]', 'n1x1double10'].map(t => new RegExp(t.replace(/[[\]]/g, '\\$&').replace('1x6', '1x\\d'))))
  await shot('variables')
})

test('wrong answer explains without giving the solution', async () => {
  await paste('cift = 0:2:n;\n'); await checkIt()
  await expect(term()).toContainText('Geçen test: 0/4', { timeout: 30_000 }); await expect(term()).toContainText('5 eleman bekleniyordu')
  await shot('wrong-answer')
  await w.getByRole('tab', { name: 'Test sonuçları' }).click()
  await expect(w.locator('.test').first()).toContainText('Beklenen'); await expect(w.locator('.test', { hasText: 'gizli' }).first()).not.toContainText('Beklenen')
  await shot('tests'); await expect(w.locator('.task')).not.toContainText('Referans çözüm')
})

test('a syntax error marks the line and is explained in Turkish, with the original message', async () => {
  await paste('cift = 2:2:n;\nx = (3 + 4;\n'); await w.keyboard.press('Control+Shift+Enter')
  await expect(w.locator('.diag').first()).toContainText('Açılan ( kapanmamış', { timeout: 30_000 }); await expect(w.locator('.diag').first()).toContainText('2. satır'); await expect(w.locator('.diag code')).not.toBeEmpty()
  await expect(w.locator('.monaco .squiggly-error').first()).toBeVisible(); await shot('syntax-error')
  await w.locator('.diag').first().click(); await expect(w.locator('.status')).toContainText('Satır 2')
  await w.keyboard.press('End'); await w.keyboard.type(' '); await expect(w.locator('.monaco .squiggly-error')).toHaveCount(0)
})

test('an error while running keeps the output before it', async () => {
  await paste("disp('ilk satır')\ny = Cift + 1;\n"); await w.keyboard.press('Control+Enter')
  await expect(term()).toContainText('ilk satır'); await expect(term()).toContainText('Cift tanımlı değil'); await expect(term()).toContainText('2. satır')
  await shot('runtime-error')
})

test('an endless loop is stopped, the app goes on', async () => {
  await paste('while true\nend\n'); await w.keyboard.press('Control+Enter')
  await expect(w.getByRole('button', { name: 'Durdur' })).toBeVisible(); await w.waitForTimeout(700); await w.keyboard.press('Shift+F5')
  await expect(term()).toContainText('Kod durduruldu', { timeout: 10_000 })
  await w.keyboard.press('Control+Enter') // and once more until the time is over
  await expect(term()).toContainText('10 saniyede bitmediği için durduruldu', { timeout: 20_000 }); await expect(term()).toContainText('while koşulu')
  await paste("disp(6 * 7)\n"); await w.keyboard.press('Control+Enter'); await expect(term()).toContainText('42', { timeout: 20_000 })
  await expect(w.locator('.status')).not.toContainText('hazırlanıyor')
})

test('accepted in less than a second: progress, explanation and reference solution', async () => {
  await paste(solution('vek-cift')); await w.locator('.term').click(); await w.keyboard.type('clear'); await w.keyboard.press('Enter')
  const t = Date.now(); await checkIt(); await expect(term()).toContainText('Geçen test: 4/4'); const ms = Date.now() - t
  console.log(`Kontrol et: ${ms} ms from the click to the result on the screen`); expect(ms).toBeLessThan(1000)
  await expect(term()).toContainText('Doğru'); await expect(w.locator('.count')).toHaveText(`1 / ${vectors.length}`)
  await w.getByRole('button', { name: 'Referans çözüm' }).click(); await expect(w.locator('.task pre.block')).toContainText('cift = 2:2:n;'); await shot('accepted')
})

test('the lesson part of a question opens next to the code', async () => {
  const fold = w.locator('.task .read')
  await expect(fold).toContainText('Anlatım'); await fold.getByRole('button').first().click()
  await expect(fold.locator('pre').first()).toBeVisible(); await expect(code()).toBeVisible(); await shot('question-lesson')
  await fold.getByRole('button', { name: 'Konu anlatımlarında aç' }).click(); await expect(w.locator('.lesson nav .part[aria-current]')).toHaveText('İki nokta ile sayı dizisi')
  await w.getByRole('button', { name: /^Soruya dön/ }).click(); await expect(w.locator('.task h1')).toContainText('Çift sayılar')
})

test('completion offers functions and the variables of the file', async () => {
  await paste('hizlar = [1 2 3];\n\n'); await w.keyboard.press('ArrowDown')
  await w.keyboard.type('hiz', { delay: 60 }); await expect(w.locator('.suggest-widget .monaco-list-row').first()).toContainText('hizlar'); await w.keyboard.press('Escape')
  for (let i = 0; i < 3; i++) await w.keyboard.press('Backspace')
  await w.keyboard.type('lins', { delay: 60 }); await expect(w.locator('.suggest-widget .monaco-list-row').first()).toContainText('linspace'); await expect(w.locator('.suggest-widget')).toContainText('eşit aralıklı'); await shot('completion'); await w.keyboard.press('Escape')
})

test('shortcuts', async () => {
  await w.getByRole('button', { name: 'Sıfırla' }).click(); await expect(code()).toContainText('Kodunu buraya yaz')
  await w.keyboard.press('Control+Z'); await expect(code()).not.toContainText('Kodunu buraya yaz')
  await w.keyboard.press('Control+Y'); await expect(code()).toContainText('Kodunu buraya yaz')
  await paste("for k = 1:3\nx = k';\nend"); await w.keyboard.press('Shift+Alt+F'); await expect(w.locator('.monaco .view-line').nth(1)).toHaveText(/^\s{4}x\s=\sk';$/)
  await w.keyboard.press('Control+Home'); await w.keyboard.press('Control+/'); await expect(w.locator('.monaco .view-line').first()).toContainText('% for k'); await w.keyboard.press('Control+/')
  await w.keyboard.press('Control+F'); await expect(w.locator('.find-widget')).toBeVisible(); await w.keyboard.press('Escape')
  await w.keyboard.press('Control+B'); await expect(w.locator('.task-panel')).toBeHidden(); await w.keyboard.press('Control+B'); await expect(w.locator('.task-panel h1')).toBeVisible()
  await w.keyboard.press('Control+J'); await expect(w.locator('.bottom .tabs')).toBeHidden(); await w.getByRole('button', { name: 'Terminali göster' }).click(); await expect(w.locator('.bottom .tabs')).toBeVisible()
  const line = async (): Promise<number> => (await w.locator('.monaco .view-line').first().boundingBox())?.height ?? 0
  await expect.poll(line).toBeGreaterThan(0)
  const h = await line(); await w.keyboard.press('Control++'); await expect.poll(line).toBeGreaterThan(h); await w.keyboard.press('Control+-'); await expect.poll(line).toBe(h)
  await w.keyboard.press('Alt+ArrowRight'); await expect(w.locator('.task h1')).toHaveText(vectors[vectors.findIndex(q => q.id === 'vek-cift') + 1].title)
  await w.keyboard.press('Alt+ArrowLeft'); await expect(w.locator('.task h1')).toContainText('Çift sayılar')
  await w.keyboard.press('Control+,'); await expect(w.locator('.page h1')).toHaveText('Ayarlar')
  await page('Müfredat'); await shot('curriculum'); await topic('Vektörler')
})

test('typing a quote after a name does not add a second one', async () => {
  await code().click(); await w.keyboard.press('Control+A'); await w.keyboard.press('Delete'); await w.keyboard.type("v = x'; s = 'a';"); await expect(w.locator('.monaco .view-line').first()).toHaveText(/^v\s=\sx';\ss\s=\s'a';$/)
})

test('answer questions keep the code locked until the answer is right', async () => {
  await pick('Kaç eleman var?')
  await expect(w.getByRole('button', { name: 'Çalıştır' })).toBeDisabled()
  await w.getByRole('radio').nth(1).click(); await checkIt(); await expect(w.locator('.verdict')).toContainText('Yanlış')
  await w.getByRole('button', { name: /^İpucu/ }).click(); await expect(w.locator('.hint li')).toHaveCount(1); await shot('multiple-choice')
  await w.getByRole('button', { name: /Sonraki ipucu/ }).click(); await expect(w.locator('.hint li')).toHaveCount(2)
  await w.getByRole('radio').nth(2).click(); await checkIt(); await expect(w.locator('.verdict')).toContainText('Doğru'); await expect(w.getByRole('button', { name: 'Çalıştır' })).toBeEnabled()
  await pick('Üçer üçer'); await w.getByLabel('Tahminin').fill('  1   4 7   10'); await w.keyboard.press('Control+Shift+Enter'); await expect(w.locator('.verdict')).toContainText('Doğru')
})

test('terminal commands', async () => {
  await w.locator('.term').click()
  for (const c of ['clear', 'help']) { await w.keyboard.type(c); await w.keyboard.press('Enter') }
  await expect(term()).toContainText('terminali temizler'); await w.keyboard.type('version'); await w.keyboard.press('Enter'); await expect(term()).toContainText(/Octave|MATLAB R/)
  await w.keyboard.type('next'); await w.keyboard.press('Enter'); await expect(w.locator('.task h1')).toHaveText(vectors[vectors.findIndex(q => q.id === 'vek-adim') + 1].title)
  await pick('Bir haftanın özeti')
})

test('notes, bookmarks and workspaces', async () => {
  await w.getByRole('button', { name: 'Yer imi ekle' }).click()
  await w.getByRole('tab', { name: 'Notlarım' }).click(); await w.getByLabel('Notların').fill('mean her uzunlukta çalışır'); await w.waitForTimeout(700)
  await paste('% ana alan\nort = 1;\n'); await w.waitForTimeout(800)
  await page('Kaydedilen sorular'); await expect(w.locator('.rows')).toContainText('Bir haftanın özeti')
  await page('Notlarım'); await w.getByLabel('Notlarda ara').fill('mean'); await expect(w.locator('.note-item')).toContainText('her uzunlukta')
  await page('Yanlış yapılan'); await expect(w.locator('.rows')).toContainText('Kaç eleman var?'); await shot('wrong-list')
  await page('Ayarlar'); await w.getByLabel('Yeni alan adı').fill('deneme'); await w.keyboard.press('Enter'); await expect(w.getByRole('radio', { name: 'deneme' })).toBeChecked()
  await page('Kaydedilen sorular'); await w.locator('.row').click(); await expect(code()).toContainText('Kodunu buraya yaz')
  await page('Ayarlar'); await w.getByRole('radio', { name: 'main' }).click(); await page('Kaydedilen sorular'); await w.locator('.row').click(); await expect(code()).toContainText('ana alan')
})

test('panel sizes: drag and maximize', async () => {
  const s = w.locator('.split-x'), a = (await s.boundingBox())!
  await w.mouse.move(a.x, a.y + 200); await w.mouse.down(); await w.mouse.move(a.x + 60, a.y + 200, { steps: 5 }); await w.mouse.up()
  expect(Math.round((await s.boundingBox())!.x - a.x)).toBeGreaterThan(50)
  await w.locator('.bottom').hover(); await w.getByRole('button', { name: 'Büyüt' }).click(); await expect(w.locator('.edit .tabs')).toBeHidden(); await w.getByRole('button', { name: 'Küçült' }).click()
})

test('packs: a broken one is explained, the template brings all types', async () => {
  const bad = join(data, 'bad.json'); writeFileSync(bad, '{"id":"x"}')
  await page('Ayarlar'); await answerDialog(bad); await w.locator('.set', { hasText: 'JSON paketi ekle' }).getByRole('button').click(); await expect(w.locator('.notice')).toContainText('Paket eklenemedi')
  await answerDialog(resolve('docs/ornek-paket.json')); await w.locator('.set', { hasText: 'JSON paketi ekle' }).getByRole('button').click(); await expect(w.locator('.page')).toContainText('Örnek Paket')
  await topic('Vektörler'); await expect(w.locator('.meta')).toContainText(`/ ${vectors.length + 11}`)
  await pick('Örnek: fonksiyon yazma'); await expect(w.locator('.file')).toHaveText('karesi.m'); await paste('function y = karesi(x)\n    y = x^2;\nend\n')
  await w.keyboard.press('Control+Enter'); await expect(term()).toContainText('Örnek çağrı: y = karesi(3);'); await expect(term()).toContainText(/y =\s*9/)
  await w.keyboard.press('Control+Shift+Enter'); await expect(term()).toContainText('Geçen test: 2/2', { timeout: 30_000 }); await shot('function')
  await pick('Örnek: vektörleştirme'); await checkIt(); await expect(term()).toContainText('hâlâ döngü var', { timeout: 30_000 })
  await pick('Örnek: süreli'); await w.getByRole('button', { name: 'Süreyi başlat' }).click(); await expect(w.locator('.clock')).toContainText('4:5', { timeout: 15_000 })
})

test('figure tab', async () => {
  await pick('Örnek: grafik çizme'); await expect(w.locator('.bottom [role=tab]')).toHaveText(['Terminal', 'Değişkenler', 'Grafik'])
  await paste("t = 0:3;\nplot(t, t.^2, '--')\nxlabel('t')\ntitle('Parabol')\n"); await w.keyboard.press('Control+Enter')
  const img = w.getByAltText('Çizilen grafik'); await expect(img).toBeVisible({ timeout: 60_000 }); await expect.poll(() => img.evaluate(e => (e as HTMLImageElement).naturalWidth)).toBeGreaterThan(200); await shot('figure')
  await checkIt(); await expect(term()).toContainText('Geçen test: 1/1', { timeout: 60_000 })
  await page('Ayarlar'); await w.getByRole('button', { name: 'Kaldır' }).click(); await expect(w.locator('.page')).not.toContainText('Örnek Paket')
})

test('later topics: a function in several files, extra practice, two axes in one figure', async () => {
  await topic('Fonksiyonlar'); await pick('Verilmeyen girdi'); await expect(w.locator('.file')).toHaveText('ussu.m'); await paste(solution('fon-varsayilan')); await checkIt(); await expect(term()).toContainText('Geçen test: 4/4', { timeout: 30_000 })
  await pick('Fonksiyonda koşul'); await expect(w.locator('.meta')).toContainText(`/ ${path('fonksiyonlar').length}`); await pick('Yardımcı fonksiyon'); await expect(w.locator('.file')).toHaveText('kirp.m'); await expect(w.locator('.meta')).toContainText('/ 07')
  await topic('Birden çok grafik'); await pick('Alt alta iki alan'); await paste(solution('cok-subplot')); await w.keyboard.press('Control+Enter'); await w.getByRole('tab', { name: 'Grafik' }).click(); await expect(w.getByAltText('Çizilen grafik')).toBeVisible({ timeout: 60_000 }); await shot('subplot')
  await checkIt(); await expect(term()).toContainText('Geçen test: 1/1', { timeout: 60_000 })
  await topic('Dosyadan veri'); await expect(w.locator('.task')).toContainText('0,1.5'); await paste("A = csvread('olcum.csv')\n"); await w.keyboard.press('Control+Enter'); await expect(term()).toContainText('2.5000', { timeout: 30_000 })
  await topic('Vektörler')
})

test('contest: empty code, no hints, history', async () => {
  await size(1280, 900)
  await page('Yarışma modu'); await w.getByRole('radio', { name: 'Hepsi' }).click(); await shot('contest-setup'); await w.getByRole('button', { name: 'Yarışmayı başlat' }).click()
  await expect(w.locator('.top')).toContainText('Yarışma'); await expect(w.locator('.count')).toHaveText('0 / 3'); await expect(w.locator('.top .left')).toContainText(/59:|1:00:/)
  await expect(w.locator('.hint')).toHaveCount(0); await expect(w.locator('.task')).not.toContainText('Neden?'); await expect(code()).toContainText('Kodunu buraya yaz')
  const title = (await w.locator('.task h1').innerText()).trim(), q = pack.find(x => x.title === title)!
  await checkIt(); await expect(term()).toContainText('Geçen test: 0', { timeout: 30_000 }); await expect(w.getByRole('button', { name: 'Kontrol et' })).toBeEnabled()
  await paste(q.solution); await checkIt(); await expect(w.locator('.count')).toHaveText('1 / 3', { timeout: 30_000 })
  await w.locator('.top .left').click(); await expect(w.locator('.figures')).toContainText('1/ 3'); await shot('contest-running')
  await w.getByRole('button', { name: 'Yarışmayı bitir' }).click(); await w.getByRole('button', { name: 'Evet, bitir' }).click(); await expect(w.locator('.page')).toContainText('1/3 çözüldü')
})

test('lessons and statistics', async () => {
  await page('Konu anlatımları'); await w.locator('.lesson nav').getByRole('button', { name: 'Betik ve çıktı' }).click()
  await expect(w.locator('article')).toContainText('Hacim: 113.1'); await expect(w.locator('article pre span').first()).toBeVisible(); await shot('lesson')
  await w.locator('.lesson nav').getByRole('button', { name: 'fprintf ile biçim vermek' }).click(); await expect(w.locator('article .io').first()).toContainText('3 parca, toplam 0.75 kg'); await shot('lesson-part')
  await w.locator('.lesson nav').getByRole('button', { name: 'Vektörler' }).click()
  await app.evaluate(({ shell }) => { shell.openExternal = (async (u: string) => { (globalThis as Record<string, unknown>).opened = u }) as never })
  await w.locator('article .targets').getByRole('button', { name: /^Find the sum/ }).click()
  expect(await app.evaluate(() => (globalThis as Record<string, unknown>).opened)).toBe('https://www.mathworks.com/matlabcentral/cody/problems/3-find-the-sum-of-all-the-numbers-of-the-input-vector')
  await w.evaluate(() => { const a = (window as never as { api: { openTarget(u: string): Promise<void>; openPage(u: string): Promise<void> } }).api; return Promise.all([a.openTarget('https://example.com/'), a.openPage('https://example.com/')]) })
  expect(await app.evaluate(() => (globalThis as Record<string, unknown>).opened)).toContain('mathworks.com')
  await page('İstatistikler'); await expect(w.locator('.figures').first()).toContainText(`/ ${pack.length}`); await expect(w.locator('.cal .grid i')).not.toHaveCount(0); await shot('stats'); await w.locator('.brand').click(); await shot('home')
})

test('settings: choosing the engine, trying all questions on it', async () => {
  test.setTimeout(600_000)
  const report = join(data, 'rapor.txt'); await answerDialog(report); await page('Ayarlar'); await shot('settings')
  await w.getByRole('radio', { name: 'Octave' }).click(); await expect(w.locator('.status')).not.toContainText('hazırlanıyor', { timeout: 30_000 }); await expect(w.locator('.set', { hasText: 'Yeniden ara' })).toContainText('Octave 1')
  await w.locator('.set', { hasText: 'Bütün soruları bu motorda sına' }).getByRole('button').click()
  await expect(w.locator('.set', { hasText: 'Bütün soruları bu motorda sına' }).getByRole('button')).toHaveText(/\d+ \/ \d+/, { timeout: 20_000 })
  await expect(w.locator('.notice')).toContainText('Uyuşmazlık yok', { timeout: 500_000 }); expect(readFileSync(report, 'utf8')).toContain('Uyuşmazlık yok.')
  await w.getByRole('radio', { name: 'Otomatik' }).click(); await expect(w.locator('.status')).not.toContainText('hazırlanıyor', { timeout: 30_000 })
})

test('export, then import into the same app', async () => {
  const file = join(data, 'export.json')
  await answerDialog(file); await page('Ayarlar'); await w.locator('.set', { hasText: 'Dışa aktar' }).getByRole('button').click(); await expect(w.locator('.notice')).toContainText('Yedek kaydedildi')
  await page('Kaydedilen sorular'); await w.locator('.row').click(); await paste('% sonradan yazıldı\n'); await w.waitForTimeout(800)
  await page('Ayarlar'); await w.locator('.set', { hasText: 'İçe aktar' }).getByRole('button').click(); await w.getByRole('button', { name: 'Evet, dosya seç' }).click(); await expect(w.locator('.notice')).toContainText('Veriler yüklendi')
  await page('Kaydedilen sorular'); await w.locator('.row').click(); await expect(code()).toContainText('ana alan')
})

test('fits common screen sizes without overflow', async () => {
  for (const [x, y] of [[1366, 728], [1536, 824], [1920, 1040], [2560, 1400], [1093, 582]]) {
    await size(x, y); await w.waitForTimeout(400)
    const o = await w.evaluate(() => [...document.querySelectorAll('.top, .status, .task-panel, .edit .tabs, .bottom .tabs')].filter(e => e.scrollWidth > e.clientWidth + 1).map(e => e.className))
    expect(o, `${x}x${y}`).toEqual([]); expect(await w.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true); await shot(`size-${x}`)
  }
  await size(1175, 735)
})

test('everything is still there after a restart', async () => {
  await app.close(); await launch()
  await expect(w.locator('.resume')).toContainText('Bir haftanın özeti'); await w.getByRole('button', { name: 'Çalışmaya devam et' }).click()
  await expect(code()).toContainText('ana alan'); await expect(w.getByRole('button', { name: 'Yer imini kaldır' })).toBeVisible()
  await w.getByRole('tab', { name: 'Notlarım' }).click(); await expect(w.getByLabel('Notların')).toHaveValue('mean her uzunlukta çalışır')
  expect(errors).toEqual([])
})

test('without an engine the app explains what to install', async () => {
  await app.close(); await launch({ PATH: '/nichts' }, mkdtempSync(join(tmpdir(), 'w4u-none-')))
  await expect(w.locator('.page h1')).toHaveText('Önce MATLAB ya da Octave gerekiyor'); await expect(w.locator('.page')).toContainText('octave.org/download'); await expect(w.locator('.status')).toContainText('MATLAB ya da Octave bulunamadı'); await shot('setup')
  await page('Konu anlatımları'); await expect(w.locator('article')).toContainText('değişken')
  await topic('Değişkenler'); await w.keyboard.press('Control+Enter'); await expect(term()).toContainText('bulunamadı')
})

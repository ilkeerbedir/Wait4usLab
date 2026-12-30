import { useEffect, useState, type ReactNode } from 'react'
import type { EngineKind, SelfTestProgress, Settings } from '@shared/types'
import { addWorkspace, applyBoot, editor, notify, removeWorkspace, switchWorkspace, updateSettings, useStore } from '../store'

const KEYS: [string, string][] = [
  ['Ctrl + Enter', 'Kodu çalıştır'], ['Ctrl + Shift + Enter', 'Cevabı kontrol et'], ['Shift + F5', 'Çalışan kodu durdur'], ['Ctrl + S', 'Kaydet'], ['Ctrl + Z', 'Geri al'], ['Ctrl + Y', 'İleri al'],
  ['Ctrl + F', 'Ara'], ['Ctrl + H', 'Değiştir'], ['Ctrl + /', 'Yorum satırı'], ['Shift + Alt + F', 'Girintileri düzelt'], ['Alt + tıklama', 'Yeni imleç ekle'], ['Ctrl + B', 'Görev panelini gizle'], ['Ctrl + J', 'Terminali gizle'],
  ['Ctrl + ,', 'Ayarları aç'], ['Ctrl + +', 'Yazıyı büyüt'], ['Ctrl + -', 'Yazıyı küçült'], ['Alt + Sağ', 'Sonraki soru'], ['Alt + Sol', 'Önceki soru'], ['F11', 'Tam ekran']
]
const Row = ({ name, note, children }: { name: string; note?: ReactNode; children?: ReactNode }) => <div className="set"><div>{name}{note && <small>{note}</small>}</div>{children}</div>

/** The path of one engine: found by itself or chosen by hand. */
function Where({ kind, name }: { kind: EngineKind; name: string }) {
  const key = kind === 'matlab' ? 'matlabPath' : 'octavePath', path = useStore(s => s.settings[key])
  const pick = async (): Promise<void> => { const settings = await window.api.pickEngine(kind); if (settings) useStore.setState({ settings }) }
  return (
    <Row name={name} note={path || 'Kendiliğinden bulunur.'}>
      <div className="btns">{path && <button type="button" className="plain" onClick={() => void updateSettings({ [key]: '' }).then(() => window.api.detect())}>Kendiliğinden bul</button>}<button type="button" className="plain" onClick={() => void pick()}>Dosya seç</button></div>
    </Row>
  )
}

/** Solves every question with the installed engine and saves what does not match in one file. */
function SelfTest({ ready }: { ready: boolean }) {
  const [now, setNow] = useState<SelfTestProgress | null>(null), [on, setOn] = useState(false)
  useEffect(() => window.api.onSelfTest(setNow), [])
  const begin = async (): Promise<void> => {
    setOn(true); setNow(null)
    const r = await window.api.selfTest()
    setOn(false)
    if (r.error) notify('Sınama tamamlanamadı: ' + r.error)
    else if (r.path) notify(`${r.failed ? r.failed + ' uyuşmazlık bulundu' : 'Uyuşmazlık yok'}. Rapor: ${r.path}`)
  }
  return <Row name="Bütün soruları bu motorda sına" note="Referans çözümleri, anlatımlardaki örnekleri ve hata iletilerini dener, uyuşmazlıkları seçtiğin dosyaya yazar. Birkaç dakika sürer."><button type="button" className="plain" disabled={!ready && !on || on} onClick={() => void begin()}>{on ? (now ? `${now.done} / ${now.total}` : 'Başlıyor') : 'Sına'}</button></Row>
}

export function SettingsPage() {
  const s = useStore(), v = s.settings, e = s.engine, up = (p: Partial<Settings>): void => void updateSettings(p), [ws, setWs] = useState(''), [sure, setSure] = useState(false)
  const Num = ({ k, min, max }: { k: 'fontSize' | 'terminalFontSize'; min: number; max: number }) => <div className="stepper"><button type="button" aria-label="Azalt" disabled={v[k] <= min} onClick={() => up({ [k]: v[k] - 1 })}>−</button><b>{v[k]} px</b><button type="button" aria-label="Artır" disabled={v[k] >= max} onClick={() => up({ [k]: v[k] + 1 })}>+</button></div>
  const Tick = ({ k, label }: { k: 'wordWrap' | 'minimap' | 'completion' | 'formatOnSave'; label: string }) => <button type="button" role="switch" className="switch" aria-checked={v[k]} aria-label={label} onClick={() => up({ [k]: !v[k] })}><i /></button>
  const Choice = <T extends string | number>({ label, value, items, set, off }: { label: string; value: T; items: [T, string][]; set: (v: T) => void; off?: (v: T) => boolean }) => <div className="choice" role="radiogroup" aria-label={label}>{items.map(([x, l]) => <button type="button" key={l} role="radio" aria-checked={x === value} disabled={off?.(x)} onClick={() => set(x)}>{l}</button>)}</div>
  const addPack = async (): Promise<void> => { const r = await window.api.addPack(); if (r.error) notify('Paket eklenemedi: ' + r.error); if (r.boot) applyBoot(r.boot) }
  const exportData = async (): Promise<void> => { await editor.flush(); const r = await window.api.exportData(); if (r.error) notify(r.error); if (r.path) notify('Yedek kaydedildi: ' + r.path) }
  const importData = async (): Promise<void> => {
    setSure(false); await editor.flush()
    const r = await window.api.importData()
    if (r.error) notify(r.error)
    if (r.boot) { editor.drop(); applyBoot(r.boot); useStore.setState(x => ({ epoch: x.epoch + 1, results: {}, problems: {}, vars: {}, images: {}, hints: {}, reveals: {}, answers: {}, answerResult: {} })); notify('Veriler yüklendi. Önceki verilerin yedeği: ' + r.path) }
  }
  return (
    <>
      <h1>Ayarlar</h1>
      <h2>Editör</h2>
      <Row name="Yazı boyutu"><Num k="fontSize" min={11} max={28} /></Row>
      <Row name="Tab genişliği"><Choice label="Tab genişliği" value={v.tabSize} items={[[2, '2'], [4, '4'], [8, '8']]} set={tabSize => up({ tabSize })} /></Row>
      <Row name="Kod tamamlama" note="Sık kullanılan fonksiyonları ve dosyadaki değişkenleri önerir. Ezberlemek istediğin dönemde kapatabilirsin."><Tick k="completion" label="Kod tamamlama" /></Row>
      <Row name="Satır kaydırma" note="Uzun satırlar alt satıra iner."><Tick k="wordWrap" label="Satır kaydırma" /></Row>
      <Row name="Minimap"><Tick k="minimap" label="Minimap" /></Row>
      <Row name="Kaydederken biçimlendir" note="Girintileri for, if ve end satırlarına göre düzeltir."><Tick k="formatOnSave" label="Kaydederken biçimlendir" /></Row>
      <h2>Motor</h2>
      <Row name={e?.found ? e.name : e ? 'MATLAB ya da Octave bulunamadı' : 'Hazırlanıyor'} note={e?.found ? e.path : e?.error}>
        <button type="button" className="plain" disabled={!e} onClick={() => void window.api.detect()}>Yeniden ara</button>
      </Row>
      <Row name="Kullanılacak motor" note="Otomatik seçiliyken MATLAB kullanılır, MATLAB yoksa Octave."><Choice<Settings['engine']> label="Kullanılacak motor" value={v.engine} items={[['auto', 'Otomatik'], ['matlab', 'MATLAB'], ['octave', 'Octave']]} set={engine => void updateSettings({ engine }).then(() => window.api.detect())} /></Row>
      <Where kind="matlab" name="MATLAB’ın yeri" /><Where kind="octave" name="Octave’ın yeri" />
      <SelfTest ready={!!e?.found} />
      <h2>Terminal</h2>
      <Row name="Yazı boyutu"><Num k="terminalFontSize" min={11} max={22} /></Row>
      <h2>Çalışma alanı</h2>
      <Row name="Etkin alan" note="Aynı soruya ikinci bir çözüm denemek için ayrı bir taslak takımı."><Choice label="Etkin alan" value={v.workspace} items={s.workspaces.map(w => [w, w])} set={w => void switchWorkspace(w)} /></Row>
      <Row name="Yeni alan"><form className="btns" onSubmit={e => { e.preventDefault(); void addWorkspace(ws); setWs('') }}><input value={ws} maxLength={24} aria-label="Yeni alan adı" placeholder="Alan adı" onChange={e => setWs(e.target.value)} /><button type="submit" className="plain" disabled={!ws.trim()}>Ekle</button></form></Row>
      {v.workspace !== 'main' && <Row name={`${v.workspace} alanını sil`} note="İçindeki taslaklar da silinir."><button type="button" className="plain" onClick={() => void removeWorkspace(v.workspace)}>Sil</button></Row>}
      <h2>Soru paketleri</h2>
      {s.packs.map(p => <Row key={p.id} name={p.title} note={`${p.count} soru${p.builtin ? ', uygulamayla gelir' : ''}`}>{!p.builtin && <button type="button" className="plain" onClick={() => void window.api.removePack(p.id).then(applyBoot)}>Kaldır</button>}</Row>)}
      {s.packErrors.map(e => <p className="bad" key={e}>{e}</p>)}
      <Row name="JSON paketi ekle"><button type="button" className="plain" onClick={() => void addPack()}>Dosya seç</button></Row>
      <h2>Veriler</h2>
      <Row name="Dışa aktar" note="İlerleme, taslaklar, notlar ve ayarlar tek bir dosyaya yazılır."><button type="button" className="plain" onClick={() => void exportData()}>Dışa aktar</button></Row>
      <Row name="İçe aktar" note="Şu anki verilerin yerine geçer. Önce otomatik yedek alınır.">{sure ? <div className="btns"><button type="button" className="plain" onClick={() => void importData()}>Evet, dosya seç</button><button type="button" className="plain" onClick={() => setSure(false)}>Vazgeç</button></div> : <button type="button" className="plain" onClick={() => setSure(true)}>İçe aktar</button>}</Row>
      <Row name="Veri klasörü" note={s.dataDir}><button type="button" className="plain" onClick={() => void window.api.openData()}>Aç</button></Row>
      <h2>Klavye kısayolları</h2>
      <dl className="keys">{KEYS.map(([k, n]) => <div key={k}><dt>{k}</dt><dd>{n}</dd></div>)}</dl>
      <p className="passive">Wait4usLab {s.version}</p>
    </>
  )
}

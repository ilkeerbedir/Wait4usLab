import { go, useStore } from '../store'

const OCTAVE = 'https://octave.org/download', MATLAB = 'https://www.mathworks.com/downloads/'
const Open = ({ url }: { url: string }) => <button type="button" className="link" onClick={() => void window.api.openPage(url)}>{url.replace('https://', '')}</button>

/** Shown while neither MATLAB nor Octave is found. */
export function Setup() {
  const e = useStore(s => s.engine)
  return (
    <>
      <h1>{e ? 'Önce MATLAB ya da Octave gerekiyor' : 'Motor aranıyor'}</h1>
      <p className="note">Wait4usLab yazdığın kodu bilgisayarındaki MATLAB ile çalıştırır, MATLAB yoksa GNU Octave kullanır. İkisi de bulunamadı. Birini kurman yeterli.</p>
      <h2>GNU Octave</h2>
      <p className="note">Ücretsizdir, bu uygulamadaki bütün sorular onunla çözülür. <Open url={OCTAVE} /> sayfasında Windows bölümündeki w64-installer.exe dosyasını indirip kur (yaklaşık 540 MB). Kurulum klasörünü değiştirmene gerek yok, değiştireceksen yolunda Türkçe harf olmasın.</p>
      <h2>MATLAB</h2>
      <p className="note">Lisans ister. Üniversiten öğrencilerine lisans veriyorsa okul e-postanla bir MathWorks hesabı açıp <Open url={MATLAB} /> sayfasından indirebilirsin. R2019a ya da daha yeni bir sürüm gerekir.</p>
      <h2>Kurduktan sonra</h2>
      <div className="set"><div>Yeniden ara<small>{e?.error?.split('\n')[0] ?? 'Bilinen kurulum klasörlerine bakılır.'}</small></div><button type="button" className="plain" disabled={!e} onClick={() => void window.api.detect()}>Yeniden ara</button></div>
      <div className="set"><div>Kurulu ama bulunamıyor<small>Dosyanın yerini Ayarlar sayfasındaki Motor bölümünden gösterebilirsin.</small></div><button type="button" className="plain" onClick={() => go('settings')}>Ayarları aç</button></div>
    </>
  )
}

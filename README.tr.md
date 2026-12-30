# Wait4usLab

[English](./README.md) · **Türkçe** · [Deutsch](./README.de.md)

Wait4usLab'i MATLAB'ı sıfırdan öğrenmek, mühendislik derslerinde kullanabilecek seviyeye gelmek ve pencereler arasında gidip gelmeden soru çözmek için geliştirdim.

Soru solda, editör ve terminal sağda duruyor. Kod bilgisayarda kurulu olan MATLAB ile çalışıyor, MATLAB yoksa GNU Octave ile. Konular değişkenlerden başlıyor ve her sorunun anlatımı kodun yanında açılabiliyor.

![Soru ekranı](docs/screenshot.png)

## Özellikler

- MATLAB'ı ya da Octave'ı kendisi bulur, hangisinin kullanılacağı ve dosyanın yeri Ayarlar'dan seçilebilir
- Motoru arka planda bir kez açar, o yüzden her çalıştırmada beklemek gerekmez
- Ekrandaki yazıyı değil değişkenlerin değerini, boyutunu ve türünü karşılaştırır, küçük yuvarlama farklarını hata saymaz
- Çalıştırdıktan sonra değişkenleri ad, boyut, tür ve değer olarak gösterir
- Sık görülen hataları Türkçe açıklar, motorun kendi iletisini de gösterir
- Sonsuz döngüyü süre dolunca durdurur ve motoru yeniden başlatır
- İpuçlarını tek tek, referans çözümü ancak soru çözülünce açar
- Yanlış yapılan soruları 1, 3, 7 ve 21 gün sonra yeniden getirir
- Notları, yer imlerini, taslakları ve istatistikleri bilgisayarda tutar, dışa ve içe aktarabilir

28 konuda 500 soru var. 304 tanesi ana yolda, 196 tanesi ek alıştırma. Konular beş bölüme ayrılıyor:

- MATLAB Temelleri: değişkenlerden matrislere, mantıksal dizilere ve metinlere
- Programlama: koşullar, döngüler, fonksiyonlar, vektörleştirme, cell ve struct, hata ayıklama
- Grafik: çizgi grafikleri, birden çok grafik, yüzeyler
- Sayısal Yöntemler: lineer sistemler, eğri uydurma, kök bulma, türev ve integral, diferansiyel denklemler, istatistik
- Mühendislik: karmaşık sayılar ve fazörler, devre çözümü, sinyaller ve FFT, dosyadan veri

Her konunun genel bir anlatımı, bir de alt başlıkları için kısa anlatımları var, bunlar toplam 220 tane. Sorular hem MATLAB'da hem ek paketsiz Octave'da çalışacak şekilde yazıldı. Bir soru çözülünce, MATLAB Cody'de aynı fikri isteyen bir soru varsa bağlantısı çıkıyor.

## Kurulum

Windows 10 veya 11 (64 bit) ve şu ikisinden biri gerekiyor:

- MATLAB R2019a veya üstü
- [GNU Octave](https://octave.org/download) (ücretsiz)

Motor uygulamanın içinde gelmiyor, ayrıca kurulması gerekiyor. İkisi de yoksa uygulama ilk açılışta ne yapılacağını anlatıyor.

`Wait4usLab-setup.exe` dosyasını çalıştır. Kurmak istemezsen `Wait4usLab-windows.zip` dosyasını bir klasöre çıkar ve `Wait4usLab.exe` dosyasını aç. Uygulama imzalı olmadığı için Windows uyarı gösterebilir. "Ek bilgi", sonra "Yine de çalıştır" seç.

### Kaynak koddan

[Node.js](https://nodejs.org) 22.12 veya üstü gerekiyor. Bu komutları proje klasöründe çalıştır:

```bash
npm install
npx install-electron
npm run build
npm start
```

| Komut | Ne yapar |
| --- | --- |
| `npm run dev` | Uygulamayı geliştirme modunda açar |
| `npm run typecheck` | TypeScript türlerini denetler |
| `npm test` | Birim testlerini çalıştırır, her soruyu gerçek motorla çözer |
| `npm run test:ui` | Uygulamayı açıp özellikleri tek tek dener |
| `npm run package` | `dist` klasörüne kurulum dosyasını ve zip'i çıkarır |

Testler `PATH` içindeki MATLAB'ı ya da Octave'ı kullanır. Başka bir dosya için `W4U_ENGINE` değişkenine yolunu yaz.

## Soru eklemek

Sorular JSON dosyalarında. Format [docs/question-format.md](docs/question-format.md) içinde anlatılıyor, [docs/ornek-paket.json](docs/ornek-paket.json) da 11 soru türünün her birinden bir örnek içeriyor.

## Klasör yapısı

```text
src/shared/      types, MATLAB lexer, comparison of values, error messages, pack schema
src/main/        Electron main process: window, SQLite, packs, IPC
src/judge/       separate process that finds the engine, runs and checks code
src/preload/     bridge between interface and main process
src/renderer/    React interface (components, pages, theme.ts, store.ts)
engine/          w4u_server.m, runs inside MATLAB or Octave
packs/           questions, curriculum, lessons and the data for the checks
test/            unit tests and end-to-end tests
```

Electron, React, TypeScript, Vite, Monaco Editor, xterm.js ve SQLite (`node:sqlite`) kullanıyor.

## Bilinen sorunlar

- Uygulama şimdiye kadar yalnızca Linux'ta Octave 11.3 ile denendi. Windows'ta ve gerçek bir MATLAB ile henüz denenmedi. Ayarlar'daki "Bütün soruları bu motorda sına" bütün soruları kurulu motorda çözer ve uyuşmazlıkları bir dosyaya yazar.
- Yazdığın kod senin kullanıcı haklarınla çalışır. Dosyalarını okuyup silebilir, ağa bağlanabilir ve başka programları açabilir, uygulama bunları engellemiyor. Güvenmediğin kodu çalıştırma.
- Yalnızca süre sınırlı: bir test için 5 saniye, Çalıştır için 10 saniye, grafik çizen kodlarda daha uzun. Bellek sınırı yok.
- Süre dolunca motor kapatılıp yeniden açılır. O ana kadar ekrana yazılanlar kaybolur ve MATLAB'ın açılması zaman alabilir.
- `input`, `keyboard` ve değersiz `pause` kullanılamaz, çünkü kod soru sormadan çalışıyor.

## Lisans

[GPLv3](./LICENSE)

MATLAB, The MathWorks, Inc. şirketinin tescilli markasıdır. Bu projenin The MathWorks ile bir bağlantısı yok.

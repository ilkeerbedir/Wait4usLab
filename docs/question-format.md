# Soru paketi formatı

Paket tek bir JSON dosyasıdır. Ayarlar sayfasındaki Soru paketleri bölümünden yüklenir. Hatalıysa uygulama hangi alanın yanlış olduğunu söyler.

```json
{
  "id": "vektor-ek",
  "title": "Vektör Alıştırmaları",
  "topics": [{ "id": "vektorler", "questions": [ ... ] }]
}
```

Konu `id` değeri `packs/curriculum.json` içindeki konulardan biri olmalı, bölüm (kurs) da oradan gelir. Soru `id` değeri bütün paketlerde tek olmalı ve sonradan değişmemeli, ilerlemen ona bağlıdır.

## Ortak alanlar

| Alan | Zorunlu | Açıklama |
| --- | --- | --- |
| `id`, `title`, `body` | evet | `body` içinde boş satır paragraf ayırır, `` `kod` `` ve `**kalın**` kullanılabilir |
| `type` | evet | Aşağıdaki 11 türden biri |
| `difficulty` | evet | `Kolay`, `Orta` veya `Zor` |
| `subtopic` | hayır | Alt konu, örneğin `linspace` |
| `hints` | evet | Sırayla açılan ipuçları. İlki soru sorsun, sonuncusu yönü göstersin, hiçbiri çözümü vermesin |
| `why` | evet | Çözüm açıklaması. Yalnızca çözüldükten sonra gösterilir |
| `solution` | hayır | Referans çözüm. Yalnızca çözüldükten sonra gösterilir, testlerde de kullanılır |
| `code` | evet | Kod sorularında başlangıç kodu, diğerlerinde incelenecek kod |
| `cursor` | hayır | `{ "line": 3, "column": 1 }` imlecin başlangıç yeri |
| `input`, `output`, `constraints`, `examples` | hayır | Soru panelinde görünür |
| `tests` | kod sorularında | Aşağıda |
| `func` | fonksiyon sorularında | Yazılacak fonksiyonun adı. Kod `main.m` yerine bu adla kaydedilir |
| `ban`, `use` | hayır | Kodda geçmemesi ya da geçmesi gereken adlar: `["for", "while"]`. Yorumlara ve metinlere bakılmaz |
| `tolerance` | hayır | `{ "rel": 1e-6, "abs": 1e-9 }`. Yazılmazsa bu değerler geçerli |
| `limits` | hayır | `{ "timeMs": 5000 }`, her test için |
| `targets` | hayır | Aynı fikri isteyen MATLAB Cody soruları: `[{ "site": "MATLAB Cody", "name": "...", "level": "...", "url": "https://www.mathworks.com/matlabcentral/cody/problems/3-find-the-sum-of-all-the-numbers-of-the-input-vector" }]` |
| `extra` | hayır | `true` ise soru ek alıştırmadır: konunun soru listesinde ayrı bölümde durur, ana yola girmez. Paket içinde ana sorulardan sonra yaz |

## Testler

Her test temiz bir çalışma alanıyla başlar. Sırası: `setup`, kullanıcının kodu, `call`, sonra karşılaştırma.

| Alan | Açıklama |
| --- | --- |
| `setup` | Hazır gelen değişkenler: `"n = 10;"`. İlk görünür testin `setup` satırı Çalıştır düğmesinde de kullanılır |
| `call` | Koddan sonra çalışan satır. Fonksiyon sorularında fonksiyonu çağırır: `"y = karesi(3);"` |
| `vars` | Değişken adı ve beklenen değer. Değer bir MATLAB ifadesidir: `{ "v": "[4; 7; 9]", "ad": "'bakir'" }`. Boyut, tür ve değer karşılaştırılır, NaN NaN'a eşit sayılır |
| `out` | Ekranda beklenen yazı. Yalnızca çıktıyı öğreten sorularda kullan |
| `figure` | Grafikte beklenenler: `{ "title": "Parabol", "xlabel": "t", "grid": true, "items": [{ "x": "0:3", "y": "[0 1 4 9]", "style": "--" }] }`. Görüntüye değil nesne özelliklerine bakılır, `items` sırası önemli değildir. Bütün alanlar aşağıda |
| `hidden` | `true` ise testin değerleri gösterilmez |
| `note` | O test yanlış çıktığında gösterilir. Çözümü değil, bakılacak yeri söylemeli |

Her testte `vars`, `out` ya da `figure` alanlarından en az biri olmalı.

### Grafik alanları

| Alan | Açıklama |
| --- | --- |
| `title`, `xlabel`, `ylabel`, `zlabel` | Yazıların kendisi |
| `grid` | `true` ya da `false` |
| `legend` | Açıklama kutusundaki yazılar, çizim sırasıyla: `["giris", "cikis"]` |
| `xlim`, `ylim` | Eksen sınırları: `[0, 2]` |
| `xscale`, `yscale` | `"log"` ya da `"linear"` |
| `items` | Çizimler. `type` yazılmazsa çizgi aranır, diğerleri `stem`, `bar`, `surface`, `contour`, `image` gibi adlardır. `x`, `y`, `z` birer MATLAB ifadesidir. `style`, `marker`, `color` (`r`, `g`, `b`, `k`) ve `width` isteğe bağlıdır |
| `panels` | `subplot` kullanan sorularda her alan için yukarıdaki alanlardan oluşan bir liste |

Soruda istemediğin bir özelliği yazma, yoksa doğru çözüm de kabul edilmez.

## Türler

| `type` | Ek kural |
| --- | --- |
| `mcq` | `options` listesi ve `answer` (doğru seçeneğin 0’dan başlayan sırası) |
| `truefalse` | `answer` 0 ise Doğru, 1 ise Yanlış |
| `output` | `answer` beklenen çıktının kendisi. Boşluk sayısına bakılmaz, satırlar önemlidir |
| `read` | `options` varsa seçmeli, yoksa `answer` metin |
| `script`, `fix`, `fill` | `tests` |
| `function` | `func` ve her testte `call` |
| `plot` | en az bir testte `figure` |
| `vectorize` | `tests`. Kodda `for` ya da `while` varsa kabul edilmez |
| `timed` | `tests` ve `minutes` |

## İki motorda da çalışması için

Sorular hem MATLAB'da hem ek paketsiz Octave'da aynı sonucu vermeli.

- `string()`, `table`, `datetime`, `contains`, `tf` ve `arguments` bloğu kullanma, Octave'da yoklar.
- Metinleri tek tırnakla yaz. Çift tırnak MATLAB'da başka bir tür verir.
- Betiğin sonuna fonksiyon ekleme, Octave çalıştırmaz. Fonksiyon için `function` türünü kullan.
- `disp` kesirli sayılarda iki motorda farklı sayıda basamak yazabilir. Tahmin sorularında 5 basamaktan uzun sayılardan kaçın ya da `fprintf` kullan.

## Denetim verileri

`packs/checks/checks.json` üç şey içerir:

- `wrong`: her kod sorusu için sık yapılan yanlış çözümler. Hiçbiri geçmemeli.
- `second`: hesap sorularının başka bir yolla yazılmış ikinci çözümü. Referans çözümle aynı sonucu vermeli.
- `proof`: seçmeli soruların cevabını gösteren küçük kodlar. `out` ekranda çıkması gereken yazı, `error: true` ise kodun hata vermesi gerekir.

`npm test` bunların hepsini motorla çalıştırır. Aynı denetim Ayarlar'daki "Bütün soruları bu motorda sına" satırında da var.

## Konu anlatımı eklemek

Anlatımlar `packs/lessons` klasöründe, konu kimliğiyle adlandırılmış Markdown dosyalarıdır, örneğin `vektorler.md`. Paragraf, `## başlık`, `- liste`, `` `kod` ``, `**kalın**` ve kod bloğu desteklenir. Dosya eklenince uygulamayı yeniden paketlemen gerekir.

Alt konuların anlatımları `packs/lessons/parts` klasöründe, yine konu kimliğiyle adlandırılmış dosyalarda durur. Her bölüm `# başlık` satırıyla başlar, hemen altındaki `> alt konu | alt konu` satırı hangi `subtopic` değerlerini anlattığını söyler. Soru ekranındaki Anlatım bölümü sorunun `subtopic` değerine bakar.

Kod blokları `matlab` adıyla açılır. Arkasına `cikti` adlı bir blok gelirse testler kodu çalıştırıp çıktıyı karşılaştırır. Bilerek hata veren örnekler için `hatali` kullanılır, testler bu kodun gerçekten hata verdiğine bakar.

`function` ile başlayan bir `matlab` bloğu ayrı bir dosya sayılır. Aynı bölümde ondan sonra gelen bloklar o fonksiyonu çağırabilir, en az biri çağırmalı.

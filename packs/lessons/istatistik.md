Aynı büyüklüğü on kez ölçersen on farklı sayı bulursun. İstatistik, bu sayılardan ne çıkarabileceğini söyler: tipik değer ne, ne kadar yayılıyor, sonuca ne kadar güvenebilirim?

```matlab
v = [9.7 9.9 9.8 10.1 9.8 9.7];
fprintf('ortalama %.3f\n', mean(v))
fprintf('sapma    %.3f\n', std(v))
fprintf('ortanca  %.3f\n', median(v))
```

```cikti
ortalama 9.833
sapma    0.151
ortanca  9.800
```

## Bu konuda

- Merkez: `mean`, `median`, `mode`
- Yayılım: `std`, `var`, `max(v) - min(v)`
- Sıralama ve dağılım: `sort`, `unique`, `hist`
- Rastgele sayılar ve onlarla yapılan denemeler
- İki büyüklük arasındaki ilişki

## Önce bak, sonra hesapla

Bir veri kümesini iki sayıya indirmeden önce çiz. Tek bir hatalı ölçüm ortalamayı kaydırır, iki ayrı grup tek bir ortalamanın arkasında kaybolur. `plot(v, 'o')` ve `hist(v)` birkaç saniye sürer ve çoğu sürprizi baştan gösterir.

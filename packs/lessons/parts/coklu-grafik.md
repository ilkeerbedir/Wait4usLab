# hold: üstüne çizmek
> hold

`plot` her seferinde ekseni baştan kurar. `hold on` bunu durdurur ve sonraki çizimler eskilerin üstüne eklenir:

```matlab
x = 0:0.1:3;
plot(x, x)
hold on
plot(x, x .^ 2)
hold off
```

`hold on` bir kez yazılır ve `hold off` gelene kadar geçerlidir. Sonunda `hold off` yazmak iyi alışkanlıktır, yoksa bir sonraki çizim de üstüne eklenir.

## Yardımcı çizgiler

Eşik ya da hedef değerini göstermek için iki noktalı bir doğru yeter:

```matlab
t = 0:10;
v = 5 + t / 2;
plot(t, v)
hold on
plot([0 10], [8 8], 'k--')
hold off
```

x değerleri doğrunun başı ve sonu, y değerleri ikisinde de 8.

Eksendeki çizimlerin listesi `get(gca, 'children')` ile alınır. `gca` (get current axes) o anki eksen demektir.

# Tek komutla birden çok eğri
> Tek plot, birden çok çizgi

`plot`, x, y ve biçim üçlülerini art arda alır:

```matlab
x = 0:5;
plot(x, x, 'b-', x, 2 * x, 'r--', x, 3 * x, 'k:')
```

Bu yazımda `hold` gerekmez. Biçimleri yazmazsan MATLAB renkleri sırayla kendisi seçer.

## Matris çizmek

`y` yerine bir matris verirsen her **sütun** ayrı bir çizgi olur:

```matlab
t = (0:4)';
Y = [t, t .^ 2, 10 - t];
h = plot(t, Y);
disp(numel(h))
```

```cikti
3
```

Her sütunun ayrı bir sensör olduğu ölçüm tabloları tek komutla çizilir. Verin satır vektörlerindeyse önce sütuna çevirip yan yana koy: `[a' b']`.

`plot` bir sonuç da verebilir: çizgilerin tutamaçları (handle). Sonradan özelliklerini değiştirmek için kullanılır, `set(h(1), 'LineWidth', 2)` gibi.

# legend: hangi çizgi ne?
> Açıklama kutusu

```matlab
x = linspace(0, 5, 50);
plot(x, exp(-x), x, exp(-2 * x))
legend('yavas', 'hizli')
```

Yazılar, çizgilere **çizildikleri sırayla** dağıtılır. Sırayı karıştırırsan grafik yanlış bilgi verir ve bir hata iletisi de çıkmaz.

Yazı sayısı çizgi sayısından azsa kalan çizgiler kutuda görünmez.

## Kutunun yeri

Kutu eğrinin üstüne gelirse yerini değiştirirsin:

```matlab
plot(1:5, (1:5) .^ 2)
legend('kare', 'Location', 'northwest')
```

Yönler İngilizce pusula adlarıdır: `north`, `southeast`, `best`...

Yazıları bir hücre dizisinde de verebilirsin: `legend({'a', 'b'})`. Döngüyle üretilen yazılar için bu gerekir.

# subplot: pencereyi bölmek
> subplot

`subplot(m, n, k)` pencereyi m satır, n sütunluk alanlara böler ve k. alanı seçer:

```matlab
t = linspace(0, 1, 100);
subplot(2, 1, 1)
plot(t, sin(2 * pi * 3 * t))
title('gerilim')
subplot(2, 1, 2)
plot(t, cos(2 * pi * 3 * t))
title('akim')
xlabel('t (s)')
```

Alanlar soldan sağa, sonra yukarıdan aşağıya sayılır. 2x3 düzende ilk satır 1, 2, 3, ikinci satır 4, 5, 6’dır.

## Her alanın kendi yazıları var

`title`, `xlabel`, `grid`, `axis` yalnızca o an seçili olan alanı etkiler. Her alan için ayrı yazılmaları gerekir.

Karşılaştırma yapılacaksa alanların sınırlarını eşitle. MATLAB her alana kendi sınırını seçtiği için küçük bir işaret büyük görünebilir.

# Döngüyle eğri ailesi çizmek
> Döngüyle çizim

Bir ayarın etkisini göstermek için aynı formülü birkaç değerle çizersin:

```matlab
t = linspace(0, 5, 100);
tau = [0.5 1 2];
ad = cell(1, numel(tau));
hold on
for k = 1:numel(tau)
    plot(t, 1 - exp(-t / tau(k)))
    ad{k} = sprintf('tau = %g s', tau(k));
end
hold off
legend(ad)
```

- `hold on` döngüden önce bir kez yazılır.
- Açıklama yazıları döngüde bir hücre dizisinde birikir, `legend` döngüden sonra bir kez çağrılır.

Değerleri başta bir vektörde toplamak, dördüncü bir eğri eklemeyi tek bir sayı yazmaya indirir.

`subplot(2, 2, k)` döngünün içinde kullanılarak her tur ayrı bir alana da çizilebilir.

# Yeni pencere açmak ve kaydetmek
> figure ve kaydetme

`figure` yeni ve boş bir pencere açar, sonraki çizimler oraya gider:

```matlab
plot(1:5)
figure
plot((1:5) .^ 2)
disp(numel(findobj('type', 'figure')))
```

```cikti
2
```

`figure(3)` numarayla seçer ya da açar. `close all` bütün pencereleri kapatır, `clf` o anki pencereyi temizler. Bu uygulamada son çizilen pencere gösterilir.

## Dosyaya kaydetmek

Rapora koymak için grafiği dosyaya yazarsın: `print('-dpng', '-r200', 'sonuc.png')`

`-dpng` biçimi, `-r200` çözünürlüğü söyler. MATLAB’da `exportgraphics(gcf, 'sonuc.pdf')` komutu da var, çizimin çevresindeki boşluğu kendisi kırpar. PDF ve SVG büyütülünce bozulmaz, belgeler için daha uygundur.

Ekran görüntüsü almak yerine kaydetme satırını betiğe ekle. Veri değişince grafik kendiliğinden yenilenir.

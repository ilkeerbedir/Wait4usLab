# plot nasıl çalışır?
> plot

```matlab
x = [1 2 3 4];
y = [2 5 3 6];
plot(x, y)
```

Dört nokta, üç düz çizgi parçasıyla birleşir. `x` ve `y` aynı sayıda eleman içermeli.

## Yalnızca y verirsen

`plot(y)` yazınca yatay eksende sıra numaraları kullanılır: 1, 2, 3... Hızlı bir bakış için uygundur, ama zaman ya da frekans ekseni gerekiyorsa x’i mutlaka ver.

## Formül çizmek

MATLAB `y = x²` formülünü değil, senin hesapladığın noktaları çizer. Bu yüzden önce x noktalarını üretirsin:

```matlab
x = linspace(-2, 2, 100);
plot(x, x .^ 3 - x)
```

`plot` satırından sonra ekranda yeni bir çizim başlar, eskisi silinir. Birden çok eğriyi bir arada tutmayı bir sonraki konuda göreceksin.

Aynı komutla birden çok veri de verebilirsin: `plot(x, y, 'b', x2, y2, 'ro')`.

# Kaç nokta gerekir?
> Nokta sayısı

Noktalar seyrekse eğri köşeli görünür:

```matlab
x = 0:1:6;
plot(x, sin(x))
```

7 nokta var. Aynı aralığı 200 noktayla çizersen göz köşeleri seçemez:

```matlab
x = linspace(0, 6, 200);
plot(x, sin(x))
```

## Çok seyrek nokta yanıltır

Hızlı değişen bir işareti seyrek noktalarla çizersen gördüğün şekil gerçek işaret olmayabilir. sin(20x) eğrisini 0.3 adımla çizip sonra 0.01 adımla çizmeyi dene.

Kural: bir salınıma en az 20 nokta düşsün. Ekranın genişliği 1000 piksel kadar olduğundan birkaç bin noktadan fazlası da gözle görülmez.

## Uzunluk hatası

```hatali
x = 0:0.1:1;
y = [1 2 3];
plot(x, y)
```

x’in 11, y’nin 3 elemanı var. y’yi x’ten hesaplarsan bu hata hiç oluşmaz. Ölçüm verisinde ise x’i `linspace(a, b, numel(y))` ile y’ye uydurabilirsin.

# Başlık ve eksen adları
> Eksen yazıları

```matlab
t = linspace(0, 1, 50);
plot(t, 5 * t .^ 2)
title('Dusus')
xlabel('t (s)')
ylabel('yol (m)')
grid on
```

Bu komutlar her zaman `plot` satırından **sonra** gelir. `plot` ekseni baştan kurduğu için önce yazılanlar silinir.

## Hesaplanan değeri yazmak

Başlıkta bir sayı göstermek istersen `sprintf` kullanırsın:

```matlab
R = 220;
plot([0 5], [0 5] / R)
title(sprintf('R = %d ohm', R))
```

## Özel işaretler

Alt ve üst simge için `_` ve `^`: `'V_{out}'`, `'x^2'`. Yunan harfleri ters bölüyle yazılır: `'\omega t'`. Dosya adı gibi içinde alt çizgi olan metinlerde bu yüzden harfler küçülebilir.

Türkçe karakterler MATLAB’da sorunsuz görünür. Burada soruların cevabında istenen yazıyı aynen yazman yeterli.

# Renk, çizgi türü ve işaretçi
> Çizgi stili

`plot` üçüncü değer olarak kısa bir biçim metni alır:

```matlab
x = 0:5;
plot(x, x .^ 2, 'r--o')
```

- Renk: `r` kırmızı, `b` mavi, `g` yeşil, `k` siyah
- Çizgi: `-` düz, `--` kesikli, `:` noktalı, `-.` kesik noktalı
- İşaretçi: `o` daire, `x` çarpı, `+` artı, `*` yıldız, `s` kare

Üçünden istediğini yazarsın, sıra önemli değildir.

## Yalnızca noktalar

İşaretçi yazıp çizgi türünü yazmazsan noktalar birleştirilmez. Ölçüm verisi için uygun olan budur:

```matlab
T = [10 20 30 40];
R = [104 108 111 116];
plot(T, R, 'ko')
```

## Daha ayrıntılı ayarlar

Ad ve değer çiftleriyle yazılır:

```matlab
x = 0:5;
plot(x, x, 'LineWidth', 3)
```

Renk körü okurlar ve siyah beyaz baskı için eğrileri yalnızca renkle değil çizgi türüyle de ayır.

# Görünen bölgeyi seçmek
> Eksen sınırları

MATLAB sınırları kendisi seçer. Değiştirmek için:

```matlab
t = linspace(0, 10, 500);
plot(t, sin(2 * t))
axis([0 5 -1.2 1.2])
```

Sıra: x’in en küçüğü, en büyüğü, y’nin en küçüğü, en büyüğü. Yalnızca birini değiştirmek için `xlim([0 5])` ya da `ylim([-1.2 1.2])` yeter.

Veri silinmez, yalnızca pencere küçülür.

## axis equal

Geometrik şekillerde iki eksenin ölçeği aynı olmalı, yoksa çember elips görünür:

```matlab
a = linspace(0, 2 * pi, 80);
plot(3 * cos(a), 3 * sin(a))
axis equal
```

`axis tight` sınırları verinin tam kenarına çeker, `axis off` eksenleri gizler.

## Yanıltıcı sınırlar

Dikey ekseni 0’dan başlatmamak küçük farkları büyük gösterir. Raporda farkın büyüklüğü önemliyse sınırları ona göre seç ve yaz.

# Logaritmik eksen
> Logaritmik eksen

Değerler birçok onluğa yayılıyorsa (1 Hz ile 1 MHz gibi) doğrusal eksende küçük değerlerin hepsi kenara sıkışır. Logaritmik eksende her 10 kat eşit uzunluktadır:

```matlab
f = 10 .^ linspace(0, 5, 100);
K = 1 ./ sqrt(1 + (f / 1000) .^ 2);
semilogx(f, 20 * log10(K))
grid on
```

- `semilogx`: yatay eksen logaritmik
- `semilogy`: dikey eksen logaritmik
- `loglog`: ikisi de

## Ne zaman hangisi?

Üstel azalan bir büyüklük `semilogy` ile çizilince doğru olur. x’in bir kuvveti olan büyüklük `loglog` ile doğru olur ve eğimi kuvveti verir. Verinin hangi modele uyduğunu gözle anlamanın kolay yolu budur.

Logaritmik eksende 0 ve eksi değerler gösterilemez. Noktaları da logaritmik aralıklarla üretmek gerekir, hazır fonksiyonu `logspace(0, 5, 100)`.

# stem, bar ve diğerleri
> Başka çizim türleri

`stem` her değeri bir çubukla gösterir ve araları birleştirmez. Yalnızca belli anlarda değeri olan ayrık işaretler için kullanılır:

```matlab
n = 0:10;
stem(n, 0.7 .^ n)
```

`bar` çubuk grafik çizer. Birbirinden bağımsız sayıları karşılaştırmak için uygundur:

```matlab
bar(1:4, [12 30 25 8])
```

Diğerleri:

- `stairs(x, y)` basamaklı çizgi, bir sonraki değere kadar sabit kalan büyüklükler için
- `area(x, y)` altı dolu çizgi
- `errorbar(x, y, e)` hata payıyla ölçüm

Hepsinin kullanımı `plot` gibidir. Hangisini seçeceğine verinin türü karar verir: sürekli büyüklük çizgi, ayrık işaret `stem`, sınıflar `bar`.

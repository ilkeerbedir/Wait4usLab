# Fonksiyonun bir noktadaki eğimi
> Sayısal türev

Türevin tanımındaki limiti alamazsın, ama h’yi küçük seçip yaklaşabilirsin:

- İleri fark: (f(x + h) - f(x)) / h
- Merkezi fark: (f(x + h) - f(x - h)) / (2h)

```matlab
f = @(x) x ^ 3;
h = 1e-3;
ileri = (f(2 + h) - f(2)) / h;
merkezi = (f(2 + h) - f(2 - h)) / (2 * h);
fprintf('%.6f %.6f\n', ileri, merkezi)
```

```cikti
12.006001 12.000001
```

Gerçek değer 12. Merkezi fark aynı h ile çok daha yakın, çünkü iki yandaki hatalar birbirini götürüyor.

## h neden çok küçük olamaz?

İki değer birbirine çok yakınsa farkları yuvarlama hatasıyla dolu olur ve bu hata küçük bir h’ye bölününce büyür:

```matlab
f = @(x) x ^ 3;
h = 1e-15;
d = (f(2 + h) - f(2 - h)) / (2 * h);
disp(abs(d - 12) > 0.1)
```

```cikti
0
```

Merkezi fark için h = 1e-5 dolayları iyi bir seçimdir.

Paydaya dikkat: `/ 2 * h` önce 2’ye böler, sonra h ile çarpar. `/ (2 * h)` yaz.

# Ölçümlerden türev
> Veriden türev

`diff` komşu farkları verir. Zaman farkına bölünce ortalama eğim çıkar:

```matlab
t = [0 1 3 4];
x = [0 2 10 10];
disp(diff(x) ./ diff(t))
```

```cikti
   2   4   0
```

Sonuç bir eleman kısadır ve her değer bir **aralığa** aittir. Çizerken aralığın ortasını kullan: `(t(1:end-1) + t(2:end)) / 2`.

## Aynı uzunlukta türev: gradient

`gradient(y, h)` iç noktalarda merkezi, uçlarda tek yönlü fark kullanır ve uzunluğu korur:

```matlab
y = [0 1 4 9 16];
disp(gradient(y, 1))
```

```cikti
   1   2   4   6   7
```

y = x² için 2x beklenir: 0, 2, 4, 6, 8. İç noktalar doğru, uçlar yaklaşık. İkinci değeri (adımı) yazmazsan 1 kabul edilir.

## İkinci türev

`diff(y, 2)` farkın farkını verir. h²’ye bölünce ikinci türev olur:

```matlab
h = 0.5;
x = (0:h:2) .^ 2;
disp(diff(x, 2) / h ^ 2)
```

```cikti
   2   2   2
```

İvme her yerde 2, x = t² için beklenen de bu.

# trapz: verinin altındaki alan
> trapz

Yamuk kuralı komşu iki noktayı doğruyla birleştirir ve oluşan yamukların alanını toplar:

(x2 - x1) · (y1 + y2) / 2

```matlab
t = [0 2 3];
v = [4 6 0];
disp(trapz(t, v))
```

```cikti
13
```

İlk yamuk 2 · 5 = 10, ikincisi 1 · 3 = 3.

## Sırayı karıştırma

`trapz(x, y)`: önce yatay eksen. `trapz(y)` yazarsan aralıklar 1 sayılır. İki hata da ileti vermez, bu yüzden sonucun büyüklüğünü kabaca elle kontrol et.

## Ne kadar doğru?

Aralığı yarıya indirince hata yaklaşık dörtte birine iner:

```matlab
for n = [10 20 40]
    x = linspace(0, pi, n + 1);
    fprintf('%d parca: hata %.5f\n', n, 2 - trapz(x, sin(x)))
end
```

```cikti
10 parca: hata 0.01648
20 parca: hata 0.00411
40 parca: hata 0.00103
```

Gerçek değer 2.

# cumtrapz: o ana kadarki integral
> Birikimli integral

`trapz` tek bir sayı verir. Zaman içindeki birikimi görmek için `cumtrapz` kullanılır:

```matlab
t = 0:4;
a = [2 2 2 0 0];
v = cumtrapz(t, a);
disp(v)
```

```cikti
   0   2   4   5   5
```

İvmeden hız bulundu. İlk eleman her zaman 0’dır, sonuç `t` ile aynı uzunluktadır.

Başlangıç değeri 0 değilse eklersin: `v = v0 + cumtrapz(t, a);`

## Zincir

İvme → hız → konum için iki kez uygularsın:

```matlab
t = 0:4;
a = [2 2 2 0 0];
v = cumtrapz(t, a);
x = cumtrapz(t, v);
disp(x)
```

```cikti
         0    1.0000    4.0000    8.5000   13.5000
```

Akımdan yük, güçten enerji aynı yolla bulunur. Son eleman `trapz` ile aynıdır.

# integral: fonksiyonun integrali
> integral

```matlab
f = @(x) x .^ 2 .* exp(-x);
I = integral(f, 0, 5);
fprintf('%.6f\n', I)
```

```cikti
1.750696
```

`integral` noktaları kendisi seçer ve gereken yerlerde sıklaştırır. Sonuç varsayılan ayarlarla yaklaşık 6-10 basamak doğrudur.

## Noktalı işaretler şart

`integral` fonksiyonu birçok nokta için **tek seferde** çağırır, yani x bir vektördür:

```hatali
I = integral(@(x) x * sin(x), 0, 1);
```

Fonksiyonunu önce `f([1 2 3])` ile dene. Hata veriyorsa ya da tek sayı dönüyorsa noktalar eksiktir.

Sabit bir fonksiyon da vektör döndürmeli: `@(x) 5` yerine `@(x) 5 + 0 * x` yaz.

## Sonsuz sınırlar

```matlab
I = integral(@(x) exp(-x .^ 2), -Inf, Inf);
fprintf('%.6f %.6f\n', I, sqrt(pi))
```

```cikti
1.772454 1.772454
```

## Sık kullanılan iki büyüklük

- Ortalama değer: integral / (b - a)
- Etkin (RMS) değer: karesinin ortalamasının karekökü

```matlab
v = @(t) 325 * sin(2 * pi * 50 * t);
T = 1 / 50;
Vrms = sqrt(integral(@(t) v(t) .^ 2, 0, T) / T);
fprintf('%.1f V\n', Vrms)
```

```cikti
229.8 V
```

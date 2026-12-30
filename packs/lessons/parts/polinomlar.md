# Polinomu vektörle yazmak
> Katsayı vektörü

x³ - 4x + 2 polinomunda x² terimi yok. Vektörde yeri **0** ile doldurulur:

```matlab
p = [1 0 -4 2];
disp(polyval(p, 3))
```

```cikti
17
```

27 - 12 + 2 = 17. Sıfırı yazmazsan `[1 -4 2]` x² - 4x + 2 demek olur.

n. dereceden polinomun n + 1 katsayısı vardır.

## Birçok noktada değer

`polyval` ikinci değer olarak vektör de alır, çizim için gereken budur:

```matlab
x = linspace(-3, 3, 100);
y = polyval([1 0 -4 2], x);
plot(x, y)
grid on
```

## Sırayı sınamak

Katsayıları ters yazmak sık yapılan bir hatadır ve ileti vermez. x = 0 koyunca sabit terimi, yani vektörün **son** elemanını bulmalısın. x = 1 ise işe yaramaz, her sırada aynı sonucu verir.

# Kökler ve köklerden polinom
> Kökler

`roots` polinomun bütün köklerini sütun vektörü olarak verir:

```matlab
r = roots([1 -7 10]);
disp(sort(r))
```

```cikti
   2
   5
```

Kökler 2 ve 5, çünkü x² - 7x + 10 = (x - 2)(x - 5). Sırası garanti değildir, karşılaştıracaksan `sort` kullan. Azalan sıra için `sort(r, 'descend')`.

## Karmaşık kökler

Gerçek kökü olmayan polinomlarda karmaşık sayılar çıkar. Yalnızca gerçek kökleri almak için sanal kısmı neredeyse 0 olanları seçersin: `r(abs(imag(r)) < 1e-9)`.

## Ters yön

`poly(r)`, kökleri verilen polinomun katsayılarını bulur:

```matlab
disp(poly([2 5]))
```

```cikti
    1   -7   10
```

Baş katsayı her zaman 1 olur.

# Polinomlarla işlem
> Polinom işlemleri

**Toplama:** kuvvetler hizalı olmalı. Kısa olanın başına sıfır eklersin:

```matlab
p = [1 2 3];
q = [4 5];
disp(p + [0 q])
```

```cikti
   1   6   8
```

**Çarpma:** `conv`

```matlab
disp(conv([1 2], [1 3]))
```

```cikti
   1   5   6
```

(x + 2)(x + 3) = x² + 5x + 6. `.*` bu işi yapmaz.

**Bölme:** `[b, k] = deconv(p, q)` bölümü ve kalanı verir.

**Türev ve integral:** `polyder` ve `polyint`

```matlab
p = [2 0 -3 4];
disp(polyder(p))
disp(polyint([6 2]))
```

```cikti
   6   0  -3
   3   2   0
```

Türev 6x² - 3, integral 3x² + 2x + 0. İntegral sabiti 0 kabul edilir.

En büyük ve en küçük noktaları bulmak için türevin köklerine bakarsın: `roots(polyder(p))`.

# polyfit: ölçümlere eğri uydurmak
> polyfit

`polyfit(x, y, n)`, n. dereceden en iyi uyan polinomun katsayılarını verir. Derece 1 ise doğrudur:

```matlab
F = [0 1 2 3 4];
uzama = [0.1 2.1 3.9 6.2 7.9];
p = polyfit(F, uzama, 1);
fprintf('egim = %.3f\n', p(1))
fprintf('5 N icin tahmin = %.2f\n', polyval(p, 5))
```

```cikti
egim = 1.970
5 N icin tahmin = 9.95
```

`p(1)` eğim, `p(2)` sabit.

"En iyi", tahminlerle ölçümler arasındaki farkların **karelerinin toplamı** en küçük demektir. İlk ve son noktayı birleştiren doğru yalnızca iki ölçümü kullanır, `polyfit` hepsini.

## Üstel veriyi doğruya çevirmek

y = A · e^(b·t) biçimindeki veride logaritma alırsan log(y) = log(A) + b·t olur, bu bir doğrudur:

```matlab
t = [0 1 2 3];
y = [5 10 20 40];
p = polyfit(t, log(y), 1);
fprintf('A = %.2f, b = %.4f\n', exp(p(2)), p(1))
```

```cikti
A = 5.00, b = 0.6931
```

b = ln 2 çıktı, yani değer her adımda ikiye katlanıyor. Aynı yöntem kondansatör boşalmasında zaman sabitini bulmak için kullanılır.

# Hangi derece?
> Uygun derece

Derece arttıkça eğri noktalara daha çok yaklaşır. Bu her zaman iyi değildir. Nokta sayısından bir eksik derecede eğri bütün noktalardan geçer, ama ölçüm hatalarını da izler ve araları sert salınımlarla doldurur. Buna aşırı uydurma (overfitting) denir.

## Uyumu ölçmek

Tahminlerle ölçümlerin ortalama kare hatasının karekökü (RMSE), modelin tipik olarak ne kadar yanıldığını verir:

```matlab
x = [1 2 3 4 5 6];
y = [1.2 3.8 9.3 15.9 25.2 35.8];
for n = 1:3
    p = polyfit(x, y, n);
    h = sqrt(mean((polyval(p, x) - y) .^ 2));
    fprintf('derece %d: hata %.2f\n', n, h)
end
```

```cikti
derece 1: hata 2.47
derece 2: hata 0.19
derece 3: hata 0.17
```

1’den 2’ye geçince hata çok azaldı, 3’e geçince neredeyse aynı kaldı. Demek ki doğru derece 2.

## Karar verirken

- Olayın fiziği ne diyor? Serbest düşmede yol zamanın karesiyle değişir, 5. derecenin anlamı yoktur.
- Artıklar (ölçüm - tahmin) rastgele dağılıyorsa model iyidir. Bir kavis çiziyorsa derece düşüktür.
- Uydurulan eğriye ölçüm aralığının dışında güvenme.

# Tablodan ara değer bulmak
> Ara değer bulma

Elinde bir tablo varsa ve aradaki bir değeri istiyorsan eğri uydurman gerekmez. `interp1` komşu iki noktayı doğruyla birleştirir:

```matlab
T = [0 10 20 30];
basinc = [6 12 23 43];
disp(interp1(T, basinc, 25))
```

```cikti
33
```

20 ile 30’un tam ortasında olduğu için 23 ile 43’ün ortalaması çıktı.

## polyfit ile farkı

- `interp1` ölçümlerin hepsinden geçer. Tablo güvenilirse kullan.
- `polyfit` ölçümlerin arasından geçen tek bir eğri bulur. Ölçümler gürültülüyse kullan.

## Tablonun dışı

```matlab
disp(interp1([0 10], [1 2], 12))
```

```cikti
 NA
```

`NaN` çıkar, çünkü orada ölçüm yok. `interp1(x, y, x0, 'linear', 'extrap')` son doğruyu uzatır.

Daha yumuşak bir geçiş için dördüncü değer olarak `'spline'` yazabilirsin. x değerlerinin artan sırada olması gerekir.

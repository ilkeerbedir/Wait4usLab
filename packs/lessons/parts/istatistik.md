# Tipik değer
> Merkez ölçüleri

```matlab
v = [3 4 4 5 6 80];
disp(mean(v))
disp(median(v))
disp(mode(v))
```

```cikti
17
4.5000
4
```

- `mean`: toplam bölü eleman sayısı. Bütün değerleri kullanır, aykırı değerden çok etkilenir.
- `median`: sıraya dizince ortadaki. Eleman sayısı çiftse ortadaki ikisinin ortalaması. Aykırı değerden etkilenmez.
- `mode`: en sık geçen. Sayılabilir değerler (beden numarası, zar) için anlamlıdır.

Burada 80 bir yazım hatası olabilir. Ortalama 17, oysa beş ölçüm 3 ile 6 arasında. Ortalama ile ortanca çok farklıysa verinin içine bak.

# Yayılım
> Yayılım

Standart sapma, değerlerin ortalamadan tipik uzaklığıdır:

```matlab
v = [2 4 6];
disp(std(v))
disp(var(v))
```

```cikti
2
4
```

Hesabı: farklar -2, 0, 2. Kareleri 4, 0, 4. Toplam 8, bölü (n - 1) = 2, sonuç varyans 4. Karekökü 2.

## Neden n - 1?

Ortalamayı da aynı ölçümlerden hesapladığın için farklar olduğundan biraz küçük çıkar. n - 1’e bölmek bunu düzeltir. `std(v, 1)` n’e böler ve yalnızca elindeki veri bütün topluluksa kullanılır.

## Ortalamanın belirsizliği

Tek bir ölçümün belirsizliği `std(v)`, ortalamanınki ondan küçüktür:

```matlab
v = [9.8 10.2 10.0 9.9 10.1];
u = std(v) / sqrt(numel(v));
fprintf('%.2f +- %.2f\n', mean(v), u)
```

```cikti
10.00 +- 0.07
```

Ölçüm sayısını dört katına çıkarmak belirsizliği yarıya indirir.

## Aykırı değer

Ortalamadan 2 ya da 3 standart sapma uzaktaki değerler şüphelidir. `abs(v - mean(v)) > 2 * std(v)` onları gösterir. Atmadan önce nedenini ara ve attığını raporda yaz.

# Matrisin sütunları için
> Sütun istatistikleri

`mean`, `median`, `std`, `var`, `max` ve `min` matriste her **sütun** için ayrı sonuç verir. Ölçüm tablolarında her sütun bir sensör olduğundan bu tam istenen şeydir:

```matlab
A = [20 5; 22 9; 24 7];
disp(mean(A))
disp(std(A))
```

```cikti
   22    7
   2   2
```

Satırlar için `mean(A, 2)`. `std` ve `var` için yön **üçüncü** sıradadır, araya 0 yazılır: `std(A, 0, 2)`.

Bütün matrisin tek ortalaması: `mean(A(:))`.

En kararlı sensörü bulmak için standart sapmanın en küçük olduğu sütunu ararsın:

```matlab
A = [20 5; 22 9; 24 7.5];
[s, k] = min(std(A));
disp(k)
```

```cikti
1
```

# Sıralamak ve tekrarları atmak
> Sıralama

```matlab
v = [30 10 20 10];
disp(sort(v))
disp(sort(v, 'descend'))
disp(unique(v))
```

```cikti
   10   10   20   30
   30   20   10   10
   10   20   30
```

`sort` varsayılan olarak küçükten büyüğe sıralar. `unique` tekrarları atar ve sonucu sıralar.

## Birbirine bağlı iki dizi

`sort` ikinci sonuç olarak elemanların eski yerlerini verir. Başka bir diziyi aynı sıraya koymak için kullanılır:

```matlab
boy = [172 165 180];
ad = {'Ali', 'Ece', 'Can'};
[b, k] = sort(boy);
ad = ad(k);
disp(ad{1})
```

```cikti
Ece
```

En kısa olan Ece ilk sıraya geçti. `boy` ve `ad` ayrı ayrı sıralansaydı kimin hangi boyda olduğu kaybolurdu.

# Dağılıma bakmak
> Dağılım

Histogram, değerlerin hangi aralıklarda toplandığını gösterir:

```matlab
v = [1.2 1.8 2.1 2.4 2.6 3.9 2.2];
[n, m] = hist(v, 3);
disp(n)
hist(v, 3)
title('Dagilim')
```

```cikti
   3   3   1
```

`hist(v, 3)` aralığı 3 eşit parçaya böler. Sonuç istersen sayıları (`n`) ve parçaların ortalarını (`m`) verir, istemezsen çizer. MATLAB’da yeni kodlar için önerilen komut `histogram(v)`, Octave’da ise `hist` var.

Çok az parça ayrıntıyı saklar, çok fazla parça gürültüyü öne çıkarır. Eleman sayısının karekökü iyi bir başlangıçtır.

## Kendin saymak

Aralık sınırlarının sende olmasını istiyorsan mantıksal diziyle sayarsın: `sum(v >= 2 & v < 3)`.

## Hareketli ortalama

Zaman içindeki ölçümlerde gürültüyü azaltmak için her noktayı komşularıyla ortalarsın. `conv` bunu tek satırda yapar:

```matlab
v = [1 5 3 7 5 9];
disp(conv(v, ones(1, 3) / 3, 'valid'))
```

```cikti
   3   5   5   7
```

`'valid'` yalnızca pencerenin tam sığdığı yerleri verir.

# Rastgele sayılar
> Rastgele sayılar

- `rand(1, n)` 0 ile 1 arasında eşit dağılmış sayılar
- `randn(1, n)` ortalaması 0, standart sapması 1 olan normal dağılım
- `randi(m, 1, n)` 1 ile m arasında tam sayılar

```matlab
z = randi(6, 1, 1000);
disp(min(z))
disp(max(z))
```

```cikti
1
6
```

## Başka aralıklar

a ile b arasında: `a + (b - a) * rand(1, n)`. Ortalaması 10, sapması 0.2 olan ölçüm gürültüsü: `10 + 0.2 * randn(1, n)`.

```matlab
x = 2 + 5 * rand(1, 1000);
disp(all(x > 2 & x < 7) + 0)
```

```cikti
1
```

## Tekrar edilebilir sonuç

Rastgele sayılar bir formülle üretilir ve başlangıç değeri (tohum) aynıysa dizi de aynı olur. MATLAB’da betiğin başına `rng(1)` yazarsın, Octave’da `rand('seed', 1)`. Bu uygulama her çalıştırmada tohumu sıfırlar, yani aynı kod aynı sayıları verir.

# Deneyerek hesaplamak
> Benzetim

Formülünü bilmediğin bir olasılığı, olayı bilgisayarda binlerce kez tekrarlayıp sayarak bulabilirsin. Buna Monte Carlo yöntemi denir.

İki zarın toplamının 7 olma olasılığı:

```matlab
N = 200000;
a = randi(6, 1, N);
b = randi(6, 1, N);
oran = mean(a + b == 7);
disp(abs(oran - 1/6) < 0.01)
```

```cikti
1
```

Gerçek değer 6/36 = 1/6. Mantıksal dizinin ortalaması oranı verdiği için döngü gerekmedi.

## Ne kadar tekrar?

Hata 1/√N ile azalır. Bir basamak daha doğru sonuç 100 kat fazla deneme ister. Bu yüzden yöntem basit problemlerde yavaş kalır, çok değişkenli ve karmaşık problemlerde ise çoğu zaman tek yoldur.

`cumsum` rastgele adımların birikimini verir. Parçacıkların yayılması böyle modellenir: `x = cumsum(2 * randi(2, 1, N) - 3);`

# İki büyüklük arasındaki ilişki
> İlişki ölçmek

Korelasyon katsayısı, noktaların bir doğruya ne kadar yakın durduğunu -1 ile 1 arasında söyler:

```matlab
x = [1 2 3 4 5];
y = [2.1 3.9 6.2 7.8 10.1];
R = corrcoef(x, y);
fprintf('r = %.3f\n', R(1, 2))
```

```cikti
r = 0.999
```

`corrcoef` 2x2 bir matris verir. Köşegen her zaman 1’dir, aradığın sayı `R(1, 2)`.

- 1’e yakın: biri artarken öteki de düzenli artıyor
- -1’e yakın: biri artarken öteki azalıyor
- 0’a yakın: **doğrusal** bir ilişki yok

## Dikkat

- r eğimi söylemez. y = 0.001x ile y = 1000x için r aynıdır. Eğim için `polyfit` kullan.
- r = 0 "ilişki yok" demek değildir. Noktalar bir parabol üzerinde olabilir.
- Yüksek korelasyon, birinin ötekine sebep olduğunu göstermez.

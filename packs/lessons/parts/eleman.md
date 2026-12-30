# Noktalı işaretler
> Nokta işlemleri

```matlab
a = [2 4 6];
b = [1 2 3];
disp(a .* b)
disp(a ./ b)
disp(a .^ b)
```

```cikti
    2    8   18
   2   2   2
     2    16   216
```

Her satırda aynı sıradaki elemanlar eşleşir. İki dizinin boyutu aynı olmalı.

Toplama ve çıkarma için ayrı bir işaret yok, çünkü matrislerde de aynı anlama gelirler:

```matlab
a = [2 4 6];
b = [1 2 3];
disp(a - b)
```

```cikti
   1   2   3
```

## Tek sayıyla

`2 * a` ile `2 .* a` aynı sonucu verir. Bir diziyi tek sayıya bölmek de öyle. Emin olamadığında nokta koymak burada zarar vermez.

# * ile .* arasındaki fark
> Matris çarpımı ile farkı

İkisi de çalıştığında sonuçlar farklı olur. Hata çıkmadığı için bu durumu fark etmek zordur.

```matlab
A = [1 2; 3 4];
disp(A * A)
disp(A .* A)
```

```cikti
    7   10
   15   22
    1    4
    9   16
```

İlkinde sol üst eleman 1 · 1 + 2 · 3 = 7. İkincisinde 1 · 1 = 1.

## Hangisini istiyorum?

- Denklem sistemi, dönüşüm, matris teorisi: `*`
- Ölçümler, zaman dizileri, tablo sütunları, bir formülü çok noktada hesaplamak: `.*`

Vektörlerde `x * y'` tek bir sayı, `x' * y` bir tablo, `x .* y` ise aynı uzunlukta bir vektör verir. Sonucun boyutuna bakmak doğru işareti seçtiğini anlamanın en hızlı yolu:

```matlab
x = [1 2 3];
y = [4 5 6];
disp(size(x * y'))
disp(size(x' * y))
disp(size(x .* y))
```

```cikti
   1   1
   3   3
   1   3
```

# Kuvvet almak
> Kuvvet

`v .^ 2` her elemanın karesini alır:

```matlab
v = [1 2 3 4];
disp(v .^ 2)
```

```cikti
    1    4    9   16
```

`v^2` ise `v * v` demektir. Bir satır vektörü kendisiyle matris olarak çarpılamadığı için hata çıkar:

```hatali
v = [1 2 3 4];
v^2
```

Üs de dizi olabilir. Taban sabit, üs değişken olunca kuvvetler dizisi çıkar:

```matlab
disp(2 .^ (0:5))
disp((1:4) .^ [1 2 1 2])
```

```cikti
    1    2    4    8   16   32
    1    4    3   16
```

Sayının hemen yanına nokta gelince okuması zorlaşır. `2.^v` yazmak da olur ama `2 .^ v` daha açıktır.

# Bölmek
> Bölme

Karşılıklı bölme `./` ile yapılır:

```matlab
yol = [120 90 200];
sure = [2 1.5 4];
disp(yol ./ sure)
```

```cikti
   60   60   50
```

## Tek sayıyı diziye bölmek

Burada nokta zorunlu:

```matlab
f = [50 100 200];
periyot = 1 ./ f;
disp(periyot * 1000)
```

```cikti
   20   10    5
```

`1 / f` yazınca MATLAB bunu bir denklem çözme işlemi sayar ve boyut hatası verir. Tersine, `f / 50` sorunsuz çalışır, çünkü bölen tek sayıdır.

## Sıfıra bölme

Bir eleman sıfırsa sonuç `Inf` ya da `NaN` olur, diğerleri etkilenmez:

```matlab
disp([1 0 4] ./ [2 0 0])
```

```cikti
   0.5000      NaN      Inf
```

# Bir formülü diziye uygulamak
> Formül uygulamak

Formülü önce tek sayı için yaz, sonra diziler arasındaki `*`, `/`, `^` işaretlerine nokta ekle.

y = x² / (1 + x) için:

```matlab
x = 0:4;
y = x .^ 2 ./ (1 + x);
disp(y .* (1 + x))
```

```cikti
    0    1    4    9   16
```

- `x .^ 2`: dizi üzeri sayı, nokta gerekir.
- `1 + x`: toplama, nokta yok.
- `./`: dizi bölü dizi, nokta gerekir.

Son satırda sonucu paydayla geri çarpıp kareleri bulduk, formülün doğru yazıldığını böyle sınayabilirsin.

## Hazır fonksiyonlarla

`sqrt`, `exp`, `sin`, `abs`, `round` dizinin her elemanına ayrı uygulanır, nokta istemezler:

```matlab
v = [16 25 100];
disp(sqrt(v))
```

```cikti
    4    5   10
```

`hypot(a, b)` iki dizinin karşılıklı elemanları için karelerin toplamının karekökünü verir. Vektörlerin uzunluğunu bulmak için kısa bir yol:

```matlab
disp(hypot([3 5], [4 12]))
```

```cikti
    5   13
```

# Çarpıp toplamak
> Skaler çarpım

"Karşılıklı çarp, sonra topla" kalıbı her yerde çıkar: ağırlıklı ortalama, toplam tutar, iş, toplam enerji.

```matlab
adet = [2 1 5];
fiyat = [10 40 3];
disp(sum(adet .* fiyat))
disp(dot(adet, fiyat))
disp(adet * fiyat')
```

```cikti
75
75
75
```

Üçü de aynı sayıyı verir. İlk yol en açık olanı. Sonuncusu matris çarpımıdır: (1x3)(3x1) = 1x1.

## Ağırlıklı ortalama

Her değerin ağırlığı farklıysa `mean` kullanılmaz. Çarpıp toplar, ağırlıkların toplamına bölersin:

```matlab
deger = [70 90];
agirlik = [1 3];
disp(sum(deger .* agirlik) / sum(agirlik))
```

```cikti
85
```

90’ın ağırlığı üç kat fazla olduğu için sonuç 80 değil 85.

# Boyutların genişletilmesi
> Boyut genişletme

Boyutlar aynı değilse ama birinde o yönde tek satır ya da tek sütun varsa MATLAB onu tekrarlayarak uzatır:

```matlab
a = [10; 20; 30];
b = [1 2];
disp(a + b)
```

```cikti
   11   12
   21   22
   31   32
```

3x1 ile 1x2’den 3x2 bir tablo çıktı.

## Matrisin satırlarından bir satır çıkarmak

```matlab
A = [1 10; 3 20; 5 30];
disp(mean(A))
disp(A - mean(A))
```

```cikti
    3   20
   -2  -10
    0    0
    2   10
```

`mean(A)` 1x2, `A` 3x2. Ortalama satırı her satırdan çıkarıldı, artık her sütunun ortalaması 0.

## Sütun çarpı satır

`(1:3)' * (1:4)` 3x4 bir çarpım tablosu verir. Bütün çiftleri hesaplamak gerektiğinde işe yarar.

```matlab
disp((1:3)' * (1:4))
```

```cikti
    1    2    3    4
    2    4    6    8
    3    6    9   12
```

`diag(v)` ile çarpmak da satırları ya da sütunları ayrı ayrı ölçekler, onu matris derslerinde göreceksin.

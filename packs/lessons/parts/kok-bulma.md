# Denklemi f(x) = 0 biçimine getirmek
> Denklemi hazırlamak

x³ = 20 denklemi için f(x) = x³ - 20:

```matlab
f = @(x) x ^ 3 - 20;
x = fzero(f, 3);
disp(abs(x ^ 3 - 20) < 1e-9)
```

```cikti
1
```

Sağ tarafı 0 değilse sola geçir. `f = @(x) x^3` yazarsan bulduğun şey x³ = 0’ın köküdür ve hata iletisi çıkmaz.

## İki eğrinin kesişmesi

g(x) = h(x) ise farkları 0’dır:

```matlab
g = @(x) 4 - x;
h = @(x) log(x);
x = fzero(@(x) g(x) - h(x), [1 4]);
fprintf('x = %.4f\n', x)
```

```cikti
x = 2.9263
```

## Dışarıdan gelen değerler

Formülde geçen E, R gibi değerler anonim fonksiyon oluşturulduğu anda kopyalanır. Onları sonradan değiştirirsen `f` satırını yeniden çalıştırman gerekir.

## Sabit nokta yinelemesi

Denklem x = g(x) biçimindeyse en basit yöntem, bir tahminle başlayıp x = g(x) adımını tekrar etmektir:

```matlab
x = 1;
for k = 1:60
    x = cos(x);
end
fprintf('%.6f\n', x)
```

```cikti
0.739085
```

Her zaman yaklaşmaz. g’nin eğimi kök çevresinde 1’den büyükse adımlar uzaklaşır.

# İşaret değişimine bakmak
> İşaret değişimi

Kopmadan çizilen bir eğri eksiden artıya geçerken sıfırdan geçer. O halde f(a) ile f(b) ters işaretliyse arada en az bir kök vardır.

```matlab
f = @(x) x .^ 2 - 3 * x - 1;
x = -2:4;
y = f(x);
disp(sign(y))
k = find(y(1:end-1) .* y(2:end) < 0);
disp(x(k))
```

```cikti
   1   1  -1  -1  -1  -1   1
  -1   3
```

`sign` işareti verir: -1, 0 ya da 1. Komşu iki değerin çarpımı eksiyse aralarında işaret değişmiştir. Burada kökler -1 ile 0 ve 3 ile 4 arasında.

## Gözden kaçanlar

- Izgara kabaysa aynı aralığa iki kök düşebilir. İşaret değişmez ve ikisi de kaçar.
- Eğri eksene değip geri dönüyorsa (x² gibi) işaret hiç değişmez.
- tan(x) gibi kopan fonksiyonlarda işaret kök olmadan da değişir.

Bu yüzden önce grafiğe bakmak iyidir.

`arrayfun(f, x)`, vektörle çalışmayan bir fonksiyonu her elemana tek tek uygular.

# fzero kullanmak
> fzero

İki kullanımı var:

```matlab
f = @(x) exp(x) - 4 * x;
x1 = fzero(f, [0 1]);
x2 = fzero(f, 2);
fprintf('%.4f %.4f\n', x1, x2)
```

```cikti
0.3574 2.1533
```

- Aralık verirsen (`[0 1]`) kök kesinlikle orada aranır. İki uçta f’nin işareti farklı olmalı.
- Tek tahmin verirsen (`2`) `fzero` önce çevrede işaret değişimi arar. Hangi köke gideceği garanti değildir.

Aralığın uçları aynı işaretteyse hata alırsın:

```hatali
f = @(x) x ^ 2 + 1;
x = fzero(f, [0 3]);
```

Bu fonksiyonun gerçek kökü yoktur. İletide "must differ in sign" ya da "not a valid initial bracketing" yazar.

## Polinomlarda

Polinom köklerinin hepsini bir seferde `roots` verir, `fzero` gerekmez.

# İkiye bölme yöntemi
> İkiye bölme

İşaret değişen bir aralığı ortadan ikiye böl. Kök hangi yarıdaysa onu tut, tekrarla.

```matlab
f = @(x) x ^ 2 - 2;
a = 1;
b = 2;
for k = 1:5
    m = (a + b) / 2;
    if f(a) * f(m) <= 0
        b = m;
    else
        a = m;
    end
    fprintf('%.4f ile %.4f\n', a, b)
end
```

```cikti
1.0000 ile 1.5000
1.2500 ile 1.5000
1.3750 ile 1.5000
1.3750 ile 1.4375
1.4062 ile 1.4375
```

Karekök 2 = 1.4142... her satırda aralığın içinde.

## Ne kadar sürer?

Her adım aralığı yarıya indirir. L uzunluğundaki aralığı h’ye indirmek için log2(L / h) adım gerekir. 1’den 10⁻⁶’ya inmek 20 adımdır.

Yavaş ama güvenilirdir: başta işaret değişimi varsa mutlaka bulur. `fzero` bu yöntemle daha hızlı bir yöntemi birlikte kullanır.

# Newton yöntemi
> Newton yöntemi

Bulunduğun noktada eğriye teğet çiz, teğetin yatay ekseni kestiği yere git, tekrarla:

x(yeni) = x - f(x) / f’(x)

```matlab
f = @(x) x ^ 2 - 2;
df = @(x) 2 * x;
x = 1;
for k = 1:4
    x = x - f(x) / df(x);
    fprintf('%.10f\n', x)
end
```

```cikti
1.5000000000
1.4166666667
1.4142156863
1.4142135624
```

Dört adımda 10 basamak. Kökün yakınında doğru basamak sayısı her adımda yaklaşık ikiye katlanır.

## Bedeli

- Türevi bilmen gerekir.
- Türev 0’a yakınsa adım çok büyür ve uzaklara savrulursun.
- Kötü bir başlangıçta hiç yaklaşmayabilir.

## Durma koşulu

Adım küçülünce dur, ama bir üst sınır da koy:

```matlab
f = @(x) x ^ 3 - x - 2;
df = @(x) 3 * x ^ 2 - 1;
x = 1;
adim = 1;
n = 0;
while abs(adim) > 1e-10 && n < 50
    adim = f(x) / df(x);
    x = x - adim;
    n = n + 1;
end
fprintf('x = %.6f, %d adim\n', x, n)
```

```cikti
x = 1.521380, 7 adim
```

`x == eski` diye karşılaştırma, yuvarlama yüzünden hiç gerçekleşmeyebilir.

# En küçük noktayı bulmak
> En küçük değer

`fminbnd(f, a, b)`, bir aralıkta fonksiyonun en küçük olduğu yeri arar:

```matlab
f = @(x) (x - 1.5) ^ 2 + 4;
[x, y] = fminbnd(f, 0, 5);
fprintf('x = %.2f, f = %.2f\n', x, y)
```

```cikti
x = 1.50, f = 4.00
```

En büyük değer için eksilisini verirsin:

```matlab
P = @(R) 100 * R / (R + 50) ^ 2;
R = fminbnd(@(R) -P(R), 1, 500);
fprintf('R = %.1f ohm\n', R)
```

```cikti
R = 50.0 ohm
```

Kaynağın iç direnci 50 ohm iken en çok güç 50 ohm yükte harcanır. Bu, maksimum güç aktarımı teoremidir.

`fminbnd` aralıkta birden çok çukur varsa yalnızca birini bulur. Sonucu yaklaşık 4 basamak doğrudur, daha fazlasına ihtiyacın varsa türevin kökünü ara.

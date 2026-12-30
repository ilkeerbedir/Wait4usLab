MATLAB’ın işlem işaretleri tanıdık: `+`, `-`, `*`, `/` ve kuvvet için `^`.

```matlab
disp(7 / 2)
disp(2 ^ 10)
```

```cikti
3.5000
1024
```

Bölme her zaman kesirli yapılır, 7 / 2 burada 3 değil 3.5’tir. Çarpma işaretini yazmak zorundasın: `2x` ya da `3(4 + 1)` olmaz, `2 * x` ve `3 * (4 + 1)` olur.

## Hazır fonksiyonlar

Karekök, sinüs, yuvarlama gibi işler için hazır fonksiyonlar var. Adını yazar, parantez içinde değeri verirsin:

```matlab
x = sqrt(49);
y = abs(-3);
disp(x + y)
```

```cikti
10
```

Fonksiyon bir değer alır, bir değer verir. Sonucu bir değişkene koyabilir ya da doğrudan başka bir hesabın içinde kullanabilirsin.

## Hazır sayılar

`pi` tanımlı gelir, 3.14 yazma. `Inf` sonsuz, `NaN` ise "sayı değil" demektir. e sayısı için hazır bir ad yok, `exp(1)` yazılır.

Bu konuda işlemlerin sırasını, en çok kullanılan fonksiyonları, yuvarlamayı, açıları ve sıfıra bölmenin ne verdiğini göreceksin.

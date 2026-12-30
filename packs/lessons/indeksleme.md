Bir vektörün içindeki tek bir sayıya ulaşmak için sırasını yuvarlak parantez içinde yazarsın. Buna indeksleme denir.

```matlab
sicaklik = [18 21 25 23];
disp(sicaklik(3))
```

```cikti
25
```

`sicaklik(3)` üçüncü elemandır. MATLAB saymaya 1’den başlar.

## Üç ayrı parantez

- `( )` indeks yazmak ve fonksiyon çağırmak için
- `[ ]` dizi kurmak ve birleştirmek için
- `{ }` hücre dizileri için, onları sonra göreceksin

## İndeks de bir vektör olabilir

Tek sayı yerine birkaç sıra birden yazabilirsin. İki nokta burada çok işe yarar:

```matlab
sicaklik = [18 21 25 23];
disp(sicaklik([1 4]))
disp(sicaklik(2:4))
```

```cikti
   18   23
   21   25   23
```

## Okumak ve yazmak

İndeks eşittirin sağındaysa elemanı okursun, solundaysa değiştirirsin:

```matlab
sicaklik = [18 21 25 23];
sicaklik(1) = 19;
disp(sicaklik)
```

```cikti
   19   21   25   23
```

Bu konuda tek elemanı, aralıkları, son elemanı, silmeyi ve sınır hatalarını göreceksin. İndeksleme MATLAB’da en çok kullanacağın şeylerden biri, o yüzden kuralları el alışkanlığı olana kadar tekrar et.

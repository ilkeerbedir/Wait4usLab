MATLAB’da `*`, `/` ve `^` işaretleri dizilerde lineer cebir anlamı taşır. Elemanları tek tek işlemek istiyorsan önlerine nokta koyarsın: `.*`, `./` ve `.^`.

```matlab
adet = [2 1 5];
fiyat = [10 40 3];
disp(adet .* fiyat)
```

```cikti
   20   40   15
```

2 · 10, 1 · 40 ve 5 · 3 ayrı ayrı hesaplandı.

## Nokta olmayınca

Aynı satırı noktasız yazarsan MATLAB matris çarpımı yapmaya çalışır. İki satır vektörü bu kurala uymaz:

```hatali
adet = [2 1 5];
fiyat = [10 40 3];
tutar = adet * fiyat;
```

Yeni başlayanların en sık aldığı hata budur. İletide "Incorrect dimensions for matrix multiplication" ya da "nonconformant arguments" görürsen önce noktalara bak.

## Kısa kural

- Toplama ve çıkarma hep eleman elemandır, noktalı halleri yoktur.
- Taraflardan biri tek sayıysa `*` ve `/` için nokta fark etmez.
- İki tarafta da dizi varsa ve elemanları karşılıklı işlemek istiyorsan nokta koy.
- `sin`, `exp`, `sqrt` gibi fonksiyonlar zaten eleman eleman çalışır.

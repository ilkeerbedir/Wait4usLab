Vektörleştirme (vectorization), elemanları tek tek dolaşan bir döngüyü bütün diziye uygulanan işlemlerle yazmaktır.

Döngüyle:

```matlab
x = [1 2 3 4];
y = zeros(1, 4);
for k = 1:4
    y(k) = x(k)^2 + 1;
end
disp(y)
```

```cikti
    2    5   10   17
```

Döngüsüz:

```matlab
x = [1 2 3 4];
y = x .^ 2 + 1;
disp(y)
```

```cikti
    2    5   10   17
```

## Ne kazanırsın?

- Kod kısalır ve formüle benzer.
- İndeks hatası yapacak yer kalmaz.
- Büyük dizilerde genelde daha hızlıdır, çünkü iş MATLAB’ın içindeki hazır kodla yapılır.

Yeni MATLAB sürümleri basit döngüleri de hızlandırıyor. Bu yüzden asıl kazanç çoğu zaman okunabilirliktir.

## Nasıl düşünmeli?

Döngüye bakıp şunu sor: "Her turda ne yapılıyor?" Cevap genelde birkaç kalıptan biridir: her elemana aynı hesap, biriktirme, koşula göre seçme, komşularla işlem. Her kalıbın döngüsüz bir karşılığı var, bu konuda hepsini tek tek göreceksin.

Bu sorularda kodunda `for` ya da `while` kalırsa çözüm kabul edilmez.

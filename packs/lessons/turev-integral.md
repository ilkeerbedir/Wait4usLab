Analizde türev ve integral formüllerle alınır. Mühendislikte çoğu zaman elinde formül değil ölçümler vardır, ya da formülün integrali elle alınamaz. İki durumda da sayısal yöntem kullanılır.

- Türev: komşu değerlerin farkını aralığa bölmek
- İntegral: eğrinin altını dar parçalara bölüp alanlarını toplamak

```matlab
t = 0:0.5:2;
x = [0 1 4 9 16];
v = diff(x) ./ diff(t);
disp(v)
disp(trapz(t, x))
```

```cikti
    2    6   10   14
11
```

İlk sonuç her aralıktaki ortalama hız, ikincisi eğrinin altındaki alan.

## Hangi araç?

- Ölçüm verisi varsa: `diff`, `gradient`, `trapz`, `cumtrapz`
- Fonksiyon varsa: merkezi fark formülü ve `integral`
- Polinomsa: `polyder` ve `polyint`

İntegral almak gürültüyü azaltır, çünkü artı ve eksi hatalar birbirini götürür. Türev almak ise büyütür. Gürültülü bir ölçümden türev alıyorsan dikkatli ol.

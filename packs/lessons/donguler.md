Döngü (loop), aynı satırları tekrar tekrar çalıştırır. İki türü var:

- `for`: kaç kez döneceği belli, bir listeyi baştan sona dolaşır.
- `while`: bir koşul doğru olduğu sürece döner.

```matlab
toplam = 0;
for k = 1:4
    toplam = toplam + k;
end
disp(toplam)
```

```cikti
10
```

`k` sırayla 1, 2, 3, 4 olur. Her turda `toplam` güncellenir. Kâğıda tur tur bir tablo çizmek döngüleri anlamanın en iyi yoludur:

- k = 1, toplam = 1
- k = 2, toplam = 3
- k = 3, toplam = 6
- k = 4, toplam = 10

## MATLAB’da döngü gerekli mi?

Dizilerle yapılan birçok hesap döngüsüz yazılır ve hem kısa hem hızlı olur. Ama bir adımın sonucu öncekine bağlıysa, kaç adım gerektiği belli değilse ya da her adımda farklı bir iş yapılıyorsa döngü gerekir. Sayısal yöntemlerin çoğu böyledir.

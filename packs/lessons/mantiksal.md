Bir diziyi bir sayıyla karşılaştırınca her eleman için ayrı bir doğru/yanlış cevabı çıkar. Bu cevaplardan oluşan diziye mantıksal dizi (logical array) denir.

```matlab
puan = [45 80 62 30];
gecti = puan >= 50;
disp(gecti + 0)
disp(sum(gecti))
disp(puan(gecti))
```

```cikti
   0   1   1   0
2
   80   62
```

Üç satır üç ayrı işi gösteriyor:

1. Doğru 1, yanlış 0 olarak görünür. `+ 0` burada yalnızca sayı gibi yazdırmak için.
2. Toplamı, kaç elemanın koşulu sağladığını verir.
3. İndeks olarak kullanınca yalnızca uyan elemanları seçer.

## Neden önemli?

Başka dillerde "şu koşula uyanları bul" demek için döngü yazılır. MATLAB’da bu tek satırdır ve ölçüm temizlemek, saymak, sınırlamak gibi işlerin çoğu bu kalıpla yapılır.

Bu konudaki beş kalıbı el alışkanlığı yap: karşılaştır, say, seç, değiştir, yerini bul.

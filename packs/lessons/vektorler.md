Bir sıcaklık ölçümü tek bir sayıdır, bir haftanın ölçümleri ise yan yana duran yedi sayı. MATLAB böyle listeleri tek bir değişkende tutar ve buna vektör denir. Elemanlar köşeli parantez içine yazılır:

```matlab
akim = [0.5 0.8 1.1 0.9];
disp(numel(akim))
disp(sum(akim))
```

```cikti
4
3.3000
```

`numel` kaç eleman olduğunu, `sum` elemanların toplamını verir.

## MATLAB’ın gücü burada

Başka dillerde her eleman için bir döngü yazarsın. MATLAB’da işlem bütün vektöre birden uygulanır:

```matlab
akim = [0.5 0.8 1.1 0.9];
gerilim = 100 * akim;
disp(gerilim)
```

```cikti
    50    80   110    90
```

Ölçüm dizileri, zaman eksenleri ve sinyaller hep vektördür, bu yüzden mühendislikte yazacağın neredeyse her kodda karşına çıkarlar.

## İki yön var

Vektör yatay da olabilir dikey de. Yatay olana satır vektörü (1x4), dikey olana sütun vektörü (4x1) denir. Değerler aynı olsa da MATLAB için bunlar farklı şeylerdir ve bazı işlemlerde yönleri uymazsa hata alırsın. Değişkenler sekmesindeki boyut sütununa bakma alışkanlığı edin.

Bu konuda vektör oluşturmanın yollarını ve bütün vektöre birden uygulanan işlemleri göreceksin. Tek bir elemana ulaşmak bir sonraki konunun işi.

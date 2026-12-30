# Satır ve sütun vektörü
> Satır ve sütun

Köşeli parantez içinde boşluk ya da virgül yan yana koyar, noktalı virgül alt satıra geçer.

```matlab
satir = [5 8 2];
sutun = [5; 8; 2];
disp(size(satir))
disp(size(sutun))
```

```cikti
   1   3
   3   1
```

`size` önce satır, sonra sütun sayısını verir. İlki 1x3, ikincisi 3x1.

## Yönü çevirmek

Sona konan tek tırnak `'` satırları sütuna, sütunları satıra çevirir. Buna transpoz denir.

```matlab
x = [5 8 2]';
disp(x)
```

```cikti
   5
   8
   2
```

Tırnak metin yazarken de kullanılıyor, karışmaz: bir değerin ya da kapanan parantezin hemen arkasındaysa transpozdur.

## Virgül ve nokta

Kesirli sayıda nokta kullanılır, virgül ise yeni eleman demektir. `[2,5 3]` iki değil üç elemanlıdır: 2, 5 ve 3.

```matlab
disp(numel([2,5 3]))
```

```cikti
3
```

# İki nokta ile sayı dizisi
> İki nokta

`ilk:son` birer birer artan sayılar üretir. `ilk:adım:son` ise adımı sana bırakır.

```matlab
disp(3:7)
disp(0:5:20)
disp(10:-2:4)
```

```cikti
   3   4   5   6   7
    0    5   10   15   20
   10    8    6    4
```

Ortadaki sayı her zaman adımdır. Eksi olursa geriye sayar.

## Son sayı listeye girmeyebilir

Dizi, son sayıyı geçmeden durur. Adım tam denk gelmezse son sayı listede olmaz:

```matlab
disp(1:4:10)
```

```cikti
    1    5    9
```

9’dan sonra 13 gelirdi, 10’u aştığı için durdu.

## Eleman sayısı

0’dan 20’ye beşer beşer gidince 4 adım var, ama 5 sayı çıktı. Başlangıç noktası da sayıldığı için eleman sayısı adım sayısından bir fazladır.

```matlab
disp(numel(0:5:20))
```

```cikti
5
```

# linspace ile eşit aralık
> linspace

İki nokta yazımında adımı sen seçersin, kaç eleman çıkacağı sonradan belli olur. `linspace` bunun tersidir: kaç nokta istediğini söylersin, adımı o hesaplar.

```matlab
x = linspace(0, 10, 5);
disp(x)
```

```cikti
         0    2.5000    5.0000    7.5000   10.0000
```

Değerlerin sırası: ilk, son, nokta sayısı. İki uç da kesinlikle listededir.

5 noktanın arasında 4 boşluk var, bu yüzden adım 10 / 5 = 2 değil 10 / 4 = 2.5 oldu.

Üçüncü değeri yazmazsan 100 nokta üretir:

```matlab
disp(numel(linspace(0, 1)))
```

```cikti
100
```

## Hangisini kullanmalı?

- Adım belliyse (her 0.1 saniyede bir ölçüm) `0:0.1:T`
- Nokta sayısı belliyse (grafik için 200 nokta) `linspace(0, T, 200)`

# Vektörün özeti
> Özet fonksiyonlar

Bu fonksiyonlar bir vektör alıp tek bir sayı verir:

- `numel(v)` eleman sayısı
- `sum(v)` toplam, `prod(v)` çarpım
- `mean(v)` ortalama
- `max(v)` en büyük, `min(v)` en küçük

```matlab
puan = [70 85 40 65];
disp(mean(puan))
disp(max(puan))
disp(prod([2 3 4]))
```

```cikti
65
85
24
```

Sonuçlarını hesaplarda kullanabilirsin. En iyi notun ortalamadan ne kadar yüksek olduğu:

```matlab
puan = [70 85 40 65];
disp(max(puan) - mean(puan))
```

```cikti
20
```

Vektörü önceden bir değişkene koymak zorunda değilsin, fonksiyonun içinde de oluşturabilirsin. 3’ten 6’ya kadar sayıların toplamı:

```matlab
disp(sum(3:6))
```

```cikti
18
```

Ortalamayı `sum(v) / 4` diye elle yazma. Yarın beş not olursa kod sessizce yanlış sonuç verir. `mean(v)` ya da `sum(v) / numel(v)` her uzunlukta doğrudur.

`sort(v)` ise tek sayı değil, küçükten büyüğe sıralanmış yeni bir vektör verir.

# Bütün vektörle hesap yapmak
> Vektörle işlem

Bir vektörü bir sayıyla topladığında, çıkardığında, çarptığında ya da böldüğünde işlem her elemana uygulanır.

```matlab
metre = [1.5 2 0.8];
santim = metre * 100;
disp(santim)
```

```cikti
   150   200    80
```

Birden çok işlem de zincirlenebilir, öncelik kuralları aynıdır:

```matlab
v = [1 2 3];
disp(v * 10 / 2 - 1)
```

```cikti
    4    9   14
```

`sqrt`, `abs`, `sin` gibi fonksiyonlar da her elemana ayrı ayrı uygulanır:

```matlab
disp(sqrt([4 9 16]))
```

```cikti
   2   3   4
```

## İki vektör

Aynı boyuttaki iki vektör toplanıp çıkarılabilir, elemanlar sırayla eşleşir:

```matlab
giris = [10 20 30];
cikis = [4 15 30];
disp(giris - cikis)
```

```cikti
   6   5   0
```

Eleman sayıları farklıysa hata alırsın:

```hatali
[1 2 3] + [1 2]
```

İki vektörü birbiriyle çarpmak ayrı bir konu, çünkü `*` orada matris çarpımı demektir. Onu eleman işlemleri konusunda göreceksin. Şimdilik vektörü yalnızca tek bir sayıyla çarp.

# Vektörleri uç uca eklemek
> Birleştirme

Köşeli parantezin içine sayıların yanı sıra vektörler de yazılabilir. Hepsi sırayla yan yana dizilir.

```matlab
sabah = [18 19];
aksam = [24 22 20];
gun = [sabah aksam];
disp(gun)
```

```cikti
   18   19   24   22   20
```

Tek bir sayıyı başa ya da sona eklemek de aynı yolla yapılır:

```matlab
v = [6 7];
v = [v 8];
disp(v)
```

```cikti
   6   7   8
```

Sağ taraftaki `v` eski vektördür, sonuç yine `v` adına bağlanır. Eski hali lazımsa sonucu başka bir ada koy.

## Yönler uymalı

Yan yana ekleme satır vektörleri içindir. Bir satırla bir sütunu boşlukla birleştirmeye kalkarsan boyutlar uymaz:

```hatali
[1 2 3 [4; 5]]
```

Sütun vektörlerini alt alta eklemek için araya boşluk yerine noktalı virgül koyarsın: `[a; b]`.

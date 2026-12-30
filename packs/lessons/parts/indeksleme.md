# Tek bir elemana ulaşmak
> Tek eleman

Sıra numarası yuvarlak parantezle yazılır:

```matlab
direnc = [100 220 470 1000];
ikinci = direnc(2);
disp(ikinci)
```

```cikti
220
```

Sıra numarası bir değişken ya da hesap da olabilir. Sonuç 1, 2, 3 gibi bir tam sayı olmalı:

```matlab
direnc = [100 220 470 1000];
k = 3;
disp(direnc(k))
disp(direnc(k + 1))
```

```cikti
470
1000
```

Seçtiğin eleman artık sıradan bir sayıdır, hesapta doğrudan kullanabilirsin:

```matlab
direnc = [100 220 470 1000];
disp(direnc(1) + direnc(2))
```

```cikti
320
```

## Sıra ile değeri karıştırma

`direnc(3)` "değeri 3 olan eleman" değil, "üçüncü sıradaki eleman" demektir. Belli bir değeri aramak ayrı bir iştir, onu mantıksal dizilerde göreceksin.

# Birden çok eleman seçmek
> Aralık seçmek

İndeks yerine bir vektör yazarsan o sıradaki bütün elemanlar gelir.

```matlab
v = [5 10 15 20 25 30];
disp(v(2:4))
disp(v(1:2:6))
disp(v([6 1]))
```

```cikti
   10   15   20
    5   15   25
   30    5
```

İlk satır 2, 3 ve 4. elemanları alır. İkincisi birer atlar: 1, 3, 5. Üçüncüsü istediğin sırayla verir, tekrar da yazabilirsin.

## İki dilimi birbirinden çıkarmak

Komşu elemanların farkını bulmak için vektörü bir kaydırıp kendisinden çıkarırsın:

```matlab
konum = [0 3 8 15];
sonraki = konum(2:4);
onceki = konum(1:3);
disp(sonraki - onceki)
```

```cikti
   3   5   7
```

İki dilimin uzunluğu aynı olduğu için çıkarma yapılabiliyor. Bu işin hazır fonksiyonu da var: `diff(konum)`.

`cumsum` bunun tersini yapar, her sıraya o ana kadarki toplamı yazar:

```matlab
disp(cumsum([3 5 7]))
```

```cikti
    3    8   15
```

# end: son eleman
> end

Parantezin içindeki `end`, o vektörün son sırasıdır. Vektörün uzunluğunu bilmen gerekmez.

```matlab
v = [7 3 9 4 6];
disp(v(end))
disp(v(end-1))
disp(v(3:end))
```

```cikti
6
4
   9   4   6
```

`end-1` sondan ikinci, `3:end` üçüncüden sona kadar demektir.

## Geriye doğru

Adım eksi olursa sıralar geriye sayar ve elemanlar ters çıkar:

```matlab
v = [7 3 9 4 6];
disp(v(end:-1:1))
disp(fliplr(v))
```

```cikti
   6   4   9   3   7
   6   4   9   3   7
```

`fliplr` (flip left-right) aynı işi yapan hazır fonksiyondur.

## Neden sayı yazmıyorsun?

`v(5)` bugün son eleman olabilir. Yarın altı ölçüm gelirse kod sessizce yanlış elemanı kullanır. `v(end)` her uzunlukta doğrudur.

# Elemanı değiştirmek
> Değiştirme

Eşittirin soluna indeks yazınca yalnızca o eleman değişir:

```matlab
v = [2 4 6 8];
v(2) = 40;
disp(v)
```

```cikti
    2   40    6    8
```

Birden çok elemanı aynı anda değiştirebilirsin. Sağda ya tek bir sayı ya da aynı sayıda eleman olmalı:

```matlab
v = [2 4 6 8];
v(1:2) = 0;
v([3 4]) = [60 80];
disp(v)
```

```cikti
    0    0   60   80
```

Sayılar tutmazsa hata alırsın:

```hatali
v = [2 4 6 8];
v(1:2) = [1 2 3];
```

## İki elemanın yerini değiştirmek

Sağ taraf önce tamamen okunur, sonra sola yazılır. Bu yüzden iki elemanı tek satırda takas edebilirsin:

```matlab
v = [2 4 6 8];
v([1 2]) = v([2 1]);
disp(v)
```

```cikti
   4   2   6   8
```

İndeksi unutup `v = 40` yazarsan bütün vektör silinir ve yerine tek bir sayı gelir. Değişkenler sekmesinde boyutun 1x1’e düştüğünü görürsen sebebi budur.

# Eleman eklemek ve silmek
> Ekleme ve silme

Olmayan bir sıraya yazarsan vektör büyür. Arada boşluk kalırsa 0 ile dolar:

```matlab
v = [1 2 3];
v(4) = 4;
v(6) = 6;
disp(v)
```

```cikti
   1   2   3   4   0   6
```

Sona eklemenin iki yolu var, ikisi de aynı sonucu verir: `v(end+1) = x` ve `v = [v x]`.

## Silmek

Bir elemanı silmek için ona boş köşeli parantez atarsın:

```matlab
v = [10 20 30 40];
v(2) = [];
disp(v)
disp(numel(v))
```

```cikti
   10   30   40
3
```

0 atamak silmek değildir, eleman yerinde durur ve değeri 0 olur.

## Birden çok silerken dikkat

Silinen elemanın sağındakiler sola kayar, yani sıra numaraları değişir. Birkaç eleman silecekken hepsini tek satırda yaz:

```matlab
v = [10 20 30 40];
v([1 3]) = [];
disp(v)
```

```cikti
   20   40
```

# Sınır hataları
> Sınırlar

İndeksle ilgili iki hata var, ikisi de kolay tanınır.

**Olmayan elemanı okumak:**

```hatali
v = [4 5 6];
x = v(7);
```

Vektörde 3 eleman var, 7. istendi. Çoğu zaman sebep, uzunluğu varsaymaktır. `numel(v)` ile kontrol et ya da `end` kullan.

**Sıfır ya da kesirli indeks:**

```hatali
v = [4 5 6];
x = v(0);
```

Sıralar 1’den başlar ve tam sayıdır. İndeksi bir hesaptan çıkarıyorsan, örneğin ortadaki elemanı ararken, yuvarlamayı unutma:

```matlab
v = [4 5 6 7 8];
orta = ceil(numel(v) / 2);
disp(v(orta))
```

```cikti
6
```

Okumak hata verirken yazmak vermez: `v(7) = 1` vektörü 7 elemana uzatır. Yanlış sıraya yazdığında uyarı almayacağını aklında tut.

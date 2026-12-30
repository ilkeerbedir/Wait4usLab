# Karşılaştırma işaretleri
> Karşılaştırma

- `==` eşit mi
- `~=` eşit değil mi
- `<`, `<=`, `>`, `>=`

Tek `=` atama, çift `==` sorudur. Sonucun türü `logical` olur:

```matlab
x = 7;
c = x == 7;
disp(class(c))
```

```cikti
logical
```

Dizilerde her eleman ayrı karşılaştırılır:

```matlab
v = [3 7 7 1];
disp((v == 7) + 0)
disp((v ~= 7) + 0)
```

```cikti
   0   1   1   0
   1   0   0   1
```

Karşılaştırma işaretlerinin noktalı hali yoktur, zaten eleman eleman çalışırlar.

## Kesirli sayılarda == kullanma

```matlab
x = 0.1 + 0.2;
disp((x == 0.3) + 0)
disp((abs(x - 0.3) < 1e-9) + 0)
```

```cikti
0
1
```

`x` 0.3’e çok yakın ama tam eşit değil. Kesirli sayılarda "eşit mi" yerine "fark yeterince küçük mü" diye sorulur.

# Koşulu sağlayanları saymak
> Saymak

Doğru 1, yanlış 0 sayıldığı için toplam sana sayıyı verir:

```matlab
sicaklik = [18 25 31 29 33];
disp(sum(sicaklik > 30))
disp(mean(sicaklik > 30))
```

```cikti
2
0.4000
```

İlki kaç gün, ikincisi hangi oranda. Ortalama, sayıyı eleman sayısına bölmekle aynı şeydir.

## Çift ve tek

`mod(v, 2) == 0` çiftleri gösterir:

```matlab
v = [4 7 10 3];
c = mod(v, 2) == 0;
disp(sum(c))
disp(sum(v(c)))
```

```cikti
2
14
```

Karıştırılan nokta şu: `sum(c)` **kaç tane** olduğunu, `sum(v(c))` onların **toplamını** verir.

# Koşula uyanları seçmek
> Mantıksal indeks

Parantezin içine sıra numarası yerine koşul yazarsın:

```matlab
v = [12 5 20 8];
disp(v(v > 10))
```

```cikti
   12   20
```

`v > 10` sonucu [1 0 1 0], yani 1. ve 3. eleman seçildi. Sıra bozulmaz.

Koşul başka bir diziden de gelebilir. Uzunlukları aynı olsun yeter:

```matlab
sensor = [21 22 19 24];
saat = [8 12 16 20];
disp(saat(sensor > 20))
```

```cikti
    8   12   20
```

## Silmek

Aynı indeksle boş köşeli parantez atarsan uyanlar silinir:

```matlab
v = [0 4 0 6];
v(v == 0) = [];
disp(v)
```

```cikti
   4   6
```

Mantıksal dizi yerine 0 ve 1’lerden oluşan **sayısal** bir dizi yazarsan hata alırsın, çünkü 0 geçerli bir sıra değildir. Karşılaştırmanın sonucunu olduğu gibi kullan.

# ve, veya, değil
> ve, veya, değil

- `&` ve: ikisi de doğruysa
- `|` veya: en az biri doğruysa
- `~` değil: tersine çevirir

```matlab
v = [3 15 8 40];
disp(v(v > 5 & v < 20))
disp(v(v < 5 | v > 20))
disp((~[1 0 1]) + 0)
```

```cikti
   15    8
    3   40
   0   1   0
```

## Aralık sormanın yanlış yolu

Matematikteki 5 < v < 20 yazımı MATLAB’da hata vermez, ama başka bir şey hesaplar:

```matlab
v = [3 15 8 40];
disp((5 < v < 20) + 0)
```

```cikti
   1   1   1   1
```

Önce `5 < v` hesaplanır ve 0/1 çıkar. Sonra 0 ve 1, 20’den küçük mü diye sorulur, cevap hep evettir. Aralığı her zaman iki koşulla yaz.

Sıra: önce `~`, sonra `&`, en son `|`. Karışık koşullarda parantez koymak iyi alışkanlıktır.

Tek değerlerle çalışırken `&&` ve `||` da göreceksin. Onlar koşullar konusunda gelecek.

# Koşula uyanları değiştirmek
> Koşulla değiştirme

Mantıksal indeks eşittirin solunda da çalışır:

```matlab
v = [2 -1 5 -4];
v(v < 0) = 0;
disp(v)
```

```cikti
   2   0   5   0
```

Yalnızca uyan elemanlar değişti. Buna kırpma denir, ölçümleri fiziksel sınırların içinde tutmak için kullanılır.

## min ve max ile

İki değer verilince `min` ve `max` elemanları karşılaştırıp küçüğünü ya da büyüğünü seçer:

```matlab
v = [2 9 5 14];
disp(min(v, 8))
disp(max(v, 4))
```

```cikti
   2   8   5   8
    4    9    5   14
```

`min(v, 8)` üst sınır, `max(v, 4)` alt sınır koyar. Adları kafa karıştırabilir: üstten kırpmak için `min` kullanılır.

# Yerini bulmak: find
> find

`find`, koşulu sağlayan elemanların **sıra numaralarını** verir:

```matlab
v = [4 9 1 9];
disp(find(v == 9))
disp(find(v > 3, 1))
```

```cikti
   2   4
1
```

İkinci değer kaç tane istediğini söyler, `1` yazınca yalnızca ilkini verir.

## Her zaman find gerekmez

Elemanların kendisini istiyorsan `v(find(v > 3))` yerine `v(v > 3)` yaz. Sıra numarası gerçekten lazımsa, örneğin eşiğin ilk aşıldığı anı bulurken, `find` kullan.

## En büyüğün yeri

`max` ve `min` ikinci bir sonuç daha verebilir: yerini. İki sonucu almak için köşeli parantez kullanılır:

```matlab
v = [4 9 1 9];
[deger, yer] = max(v);
disp(deger)
disp(yer)
```

```cikti
9
2
```

Eşitlikte ilk sıradaki seçilir.

# En az biri, hepsi
> any ve all

`any` en az bir doğru varsa, `all` hepsi doğruysa 1 verir:

```matlab
v = [2 4 7];
disp(any(v > 6) + 0)
disp(all(v > 6) + 0)
```

```cikti
1
0
```

Kontrol yaparken kullanışlıdır: "bütün ölçümler artı mı?", "hiç hata var mı?"

## Matrislerde

`sum` gibi sütun sütun çalışırlar. Satır için yönü 2 yazarsın:

```matlab
N = [60 70; 40 90];
disp(all(N >= 50) + 0)
disp(all(N >= 50, 2) + 0)
```

```cikti
   0   1
   1
   0
```

İlk sonuç sınavlar, ikincisi öğrenciler için.

`isequal(a, b)` iki dizinin boyutuyla birlikte tamamen aynı olup olmadığını tek cevapla söyler.

# NaN olan ölçümler
> NaN ile çalışmak

Eksik ölçümler çoğu zaman `NaN` olarak gelir. Tek bir `NaN` bütün ortalamayı bozar. Onları bulmak için `==` işe yaramaz:

```matlab
v = [4 NaN 6];
disp((v == NaN) + 0)
disp(isnan(v) + 0)
```

```cikti
   0   0   0
   0   1   0
```

`NaN` hiçbir şeye eşit değildir, kendisine bile. `isnan` bu yüzden var.

## Temizleyip hesaplamak

```matlab
v = [4 NaN 6];
gecerli = v(~isnan(v));
disp(mean(gecerli))
disp(sum(isnan(v)))
```

```cikti
5
1
```

Son satır kaç ölçümün eksik olduğunu söyler. `NaN` yerine 0 koymak genelde yanlıştır, çünkü 0 da bir ölçümdür ve ortalamayı düşürür.

# Değer vermek
> Atama

Bir ada değer vermek için `ad = değer` yazılır. Soldaki ad, sağdaki değer.

```matlab
masa = 3;
sandalye = 4 * masa;
disp(sandalye)
```

```cikti
12
```

İkinci satırda sağ tarafta bir hesap var. Önce o hesap yapılır, sonra sonuç `sandalye` adına bağlanır. Hesapta `masa` yazdığın yere o anki değeri, yani 3 girer.

## Yön önemlidir

`=` matematikteki eşitlik değildir, "sağdakini soldakine koy" demektir. Ters yazarsan MATLAB kabul etmez:

```hatali
3 = masa;
```

## Neden sayı değil ad?

`4 * 3` yazmak da 12 verir. Ama masa sayısı değişince adla yazılan kodda tek satırı değiştirirsin, sayıyla yazılanda bütün satırları ararsın. Hazır gelen değişkenlerle çalışan sorularda da bu gerekir: test, değeri değiştirip aynı kodu yeniden çalıştırır.

# Noktalı virgül ne işe yarar?
> Noktalı virgül

Satırın sonuna `;` koymazsan sonuç ekrana yazılır. Koyarsan yazılmaz. Hesap iki durumda da yapılır.

```matlab
a = 6;
b = a / 4
```

```cikti
b = 1.5000
```

`a` sessizce oluştu, `b` ise ekranda göründü. Bu biçim motora göre biraz değişir: MATLAB `b =` yazısını ve değeri ayrı satırlara koyar, Octave yan yana yazar. Değer aynıdır.

Ara sonuçları görmek istediğinde noktalı virgülü geçici olarak silmek, hata aramanın en hızlı yoludur. Bittiğinde geri koy, yoksa ekran gereksiz satırlarla dolar.

## ans

Sonucu bir ada bağlamazsan MATLAB onu `ans` adıyla saklar (answer, cevap):

```matlab
5 + 2;
disp(ans)
```

```cikti
7
```

`ans` bir sonraki adsız hesapta değişir. Lazım olacak bir sonuca her zaman kendi adını ver.

# Çalışma alanını temizlemek
> Çalışma alanı

`clear ad` bir değişkeni siler, tek başına `clear` hepsini siler. `whos` ise o anda hangi değişkenlerin olduğunu listeler.

```matlab
en = 3;
boy = 5;
clear en
disp(exist('en', 'var'))
disp(exist('boy', 'var'))
```

```cikti
0
1
```

`exist('en', 'var')` bu adda bir değişken varsa 1, yoksa 0 verir. Silinen bir adı kullanmak hatadır:

```hatali
en = 3;
clear en
disp(en)
```

## Değerler kopyalanır

Bir değişkenle hesap yapınca sonuç o andaki değerden hesaplanır ve bağımsız olarak saklanır.

```matlab
kare = 4;
buyuk = kare * 10;
kare = 1;
disp(buyuk)
```

```cikti
40
```

`kare` sonradan değişse de silinse de `buyuk` 40 kalır.

İnternette bulacağın betiklerin çoğu `clear; clc; close all` ile başlar. Bu uygulamada her çalıştırma zaten boş başlar, yazmana gerek yok. Değişkenleri hazır gelen sorularda `clear` yazarsan o hazır değişkenleri de silersin.

# Değişken adları
> Adlandırma

Bir adın kuralları kısa:

- Harfle başlar.
- Devamında harf, rakam ve alt çizgi olabilir.
- Boşluk, tire ve Türkçe harf (`ı ş ğ ü ö ç`) olmaz.
- `end`, `if`, `for` gibi dilin kendi kelimeleri ad olamaz.

```matlab
oda_sicakligi = 21;
R1 = 470;
disp(oda_sicakligi + R1)
```

```cikti
491
```

`oda-sicakligi` yazsaydın MATLAB bunu "oda eksi sicakligi" diye okurdu.

## Büyük ve küçük harf

`Akim` ile `akim` iki ayrı addır. Birine değer verip ötekini kullanırsan "tanımlı değil" hatası alırsın:

```hatali
Akim = 2;
guc = 230 * akim;
```

Bu hata ilk haftalarda en çok görülenlerden biridir. Hep küçük harfle yazmak çoğunu önler. Fizikteki sembollerde (R, V, I) büyük harf kullanabilirsin, yeter ki her yerde aynı olsun.

## Hazır adların üstüne yazma

`pi`, `sum`, `max` gibi adlar MATLAB’a aittir. `sum = 5` yazarsan hata çıkmaz, ama o betikte `sum` artık toplama yapmaz. Değişkenine `toplam` gibi kendi adını ver.

# Değeri güncellemek
> Güncelleme

Var olan bir değişkene yeniden değer verince eskisi silinir. Yeni değeri hesaplarken eskisini kullanabilirsin:

```matlab
bakiye = 100;
bakiye = bakiye - 30;
bakiye = bakiye * 2;
disp(bakiye)
```

```cikti
140
```

`bakiye = bakiye - 30` matematikte anlamsız görünür, burada ise "eski değerden 30 çıkar, sonucu yerine koy" demektir. Önce sağ taraf hesaplanır (70), sonra üstüne yazılır. Üçüncü satır 70 ile çalışır, 100 ile değil.

## Eski değer lazımsa

Üstüne yazılan değer geri gelmez. Daha sonra gerekecekse önce başka bir ada kopyala:

```matlab
hiz = 50;
eski = hiz;
hiz = 80;
disp(hiz - eski)
```

```cikti
30
```

Kâğıt üzerinde her satırdan sonra değişkenlerin değerini alt alta yazmak, böyle kodları okumayı çok kolaylaştırır.

# Türler: sayı, metin, doğru/yanlış
> Türler

Her değerin bir türü vardır. `class` türün adını verir.

```matlab
disp(class(12))
disp(class(0.5))
disp(class('volt'))
disp(class(true))
```

```cikti
double
double
char
logical
```

- `double` sayıdır. 12 gibi kesirsiz sayılar da `double` olur, yani türü sen seçmek zorunda değilsin. Yaklaşık 16 basamak doğrulukla saklanır.
- `char` metindir ve tek tırnak içinde yazılır: `'volt'`.
- `logical` doğru ya da yanlıştır: `true`, `false`. Tırnaksız yazılır.

MATLAB’da ayrıca çift tırnakla yazılan `"volt"` biçiminde metinler var. Octave onları tek tırnaklılarla aynı sayar. Bu uygulamada tek tırnak kullanacağız.

## Çok büyük ve çok küçük sayılar

`e` harfi 10’un kuvvetini gösterir. `4.7e3` demek 4,7 × 10³ demektir, `2e-6` ise 2 × 10⁻⁶.

```matlab
direnc = 4.7e3;
disp(direnc)
```

```cikti
4700
```

Mühendislikte mikrofarad, nanometre gibi birimlerle çalışırken bu yazım çok işine yarar. `2 * 10^-6` da olur, ama `2e-6` hem kısa hem daha az hata çıkarır.

# Adı olmayan sonuç: ans
> ans

Bir hesabı hiçbir ada koymazsan sonuç yine kaybolmaz, `ans` (answer) adlı değişkene gider:

```matlab
7 * 6;
disp(ans)
```

```cikti
42
```

`ans` her yeni adsız hesapta değişir. Bir ada koyduğun hesaplar ise ona dokunmaz:

```matlab
7 * 6;
x = 100;
disp(ans)
10 - 1;
disp(ans)
```

```cikti
42
9
```

İlk `disp(ans)` hâlâ 42 yazar, çünkü `x = 100` bir atamadır. Ondan sonraki adsız hesap `ans` değerini 9 yapar.

Hızlı bir deneme için kullanışlıdır ama betikte ona güvenme. Araya bir satır eklenince değeri değişir ve hatayı bulmak zorlaşır. Sonradan kullanacağın her değere kendi adını ver.

# Hesabı adımlara bölmek
> Ara adımlar

Uzun bir hesabı tek satıra sıkıştırmak zorunda değilsin. Ara sonuçlara ad verirsen hem okuması hem hatayı bulması kolaylaşır.

```matlab
fiyat = 800;
indirim = fiyat * 0.25;
kargo = 40;
odenecek = fiyat - indirim + kargo;
disp(odenecek)
```

```cikti
640
```

Sonuç beklediğin gibi değilse Değişkenler sekmesinden `indirim` ve `kargo` değerlerine bakarsın. Hangi adımın yanlış olduğu hemen görünür.

## Aynı adı kullanmak

Ara değerlere ileride gerek yoksa aynı değişkeni adım adım güncelleyebilirsin:

```matlab
su = 20;
su = su - 5;
su = su * 2;
disp(su)
```

```cikti
30
```

Her satır, bir önceki satırın bıraktığı değerle çalışır. Önce çıkarma sonra çarpma yapıldığı için sonuç 30. İki satırın yeri değişseydi 35 çıkardı. Adımları bölerken sıranın önemli olduğunu unutma.

## Hangisi daha iyi?

Ara değerin bir anlamı varsa (indirim, alan, süre) ona ayrı ad ver. Yalnızca bir sayının üzerinde art arda işlem yapıyorsan güncellemek yeter.

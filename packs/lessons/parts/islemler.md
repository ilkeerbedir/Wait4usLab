# İşlemlerin sırası
> İşlem önceliği

Sıra matematikteki gibidir:

- önce parantez
- sonra `^`
- sonra `*` ve `/`
- en son `+` ve `-`

Aynı düzeydeki işlemler soldan sağa yapılır.

```matlab
disp(10 - 4 / 2)
disp((10 - 4) / 2)
disp(12 / 2 * 3)
```

```cikti
8
3
18
```

Son satıra dikkat: `12 / 2 * 3` önce 6, sonra 18 olur. "12 bölü 6" demek istiyorsan `12 / (2 * 3)` yazmalısın.

## Kesir yazarken

Kâğıtta kesir çizgisinin üstü ve altı kendiliğinden ayrıdır. Tek satırda yazarken bu ayrımı parantez yapar. İki sayının toplamını üçüncüye bölmek için:

```matlab
a = 5;
b = 10;
c = 5;
disp((a + b) / c)
disp(a + b / c)
```

```cikti
3
7
```

Kural basit: kesrin üstünde ya da altında birden çok terim varsa paranteze al.

# Hazır fonksiyonları kullanmak
> Hazır fonksiyonlar

En sık lazım olacaklar:

- `sqrt(x)` karekök
- `abs(x)` mutlak değer
- `exp(x)` e üzeri x
- `log(x)` doğal logaritma, yani ln
- `log10(x)` 10 tabanında logaritma

`log` adına dikkat: okulda "log" çoğu zaman 10 tabanıdır, burada ln’dir.

```matlab
disp(sqrt(2))
disp(exp(0))
disp(log10(1000))
```

```cikti
1.4142
1
3
```

## İç içe kullanmak

Parantezin içine hesap da yazılabilir, başka bir fonksiyon da. İçeriden dışarıya doğru çalışır:

```matlab
x1 = 2;
x2 = 11;
uzaklik = abs(x1 - x2);
disp(sqrt(uzaklik))
```

```cikti
3
```

`abs(x1 - x2)` önce farkı alır (-9), sonra işareti atar (9). Fonksiyonun içindeki hesap her zaman önce biter.

## e’nin kuvveti

Formülde e^(−2) gördüğünde `exp(-2)` yazarsın. Üsteki kesrin paydasını paranteze almayı unutma: e^(−t / (a·b)) için `exp(-t / (a * b))`.

```matlab
t = 6;
a = 1.5;
b = 2;
disp(exp(-t / (a * b)))
```

```cikti
0.1353
```

## Bir fonksiyonu tanımıyorsan

MATLAB’da ya da Octave’da `help sqrt` yazınca kısa bir açıklama çıkar. MATLAB’da `doc sqrt` örnekli sayfayı açar.

# Yuvarlama ve kalan
> Yuvarlama | Kalan

Dört yuvarlama fonksiyonu var, farkları gittikleri yönde:

- `round(x)` en yakın tam sayı
- `floor(x)` aşağıya, yani sayı doğrusunda sola
- `ceil(x)` yukarıya, yani sağa
- `fix(x)` sıfıra doğru, kesirli kısmı atar

```matlab
disp(floor(3.8))
disp(ceil(3.2))
disp(floor(-3.2))
disp(fix(-3.8))
```

```cikti
3
4
-4
-3
```

Artı sayılarda `floor` ile `fix` aynı sonucu verir. Fark eksi sayılarda çıkar.

## Bölümden kalan

`mod(a, b)`, `a` sayısı `b`’ye bölününce kalanı verir. `floor(a / b)` ise kaç tam kez sığdığını.

```matlab
gun = 25;
disp(floor(gun / 7))
disp(mod(gun, 7))
```

```cikti
3
4
```

25 gün, 3 hafta ve 4 gündür. `mod(n, 2)` sıfırsa sayı çifttir, bu küçük bilgi ileride koşullarda çok işine yarayacak.

# Açılar: radyan ve derece
> Trigonometri

`sin`, `cos` ve `tan` açıyı **radyan** olarak bekler. 180 derece `pi` radyandır.

```matlab
disp(cos(pi))
disp(cos(180))
disp(cosd(180))
```

```cikti
-1
-0.5985
-1
```

İkinci satırda 180 radyan soruldu, hata çıkmadı ama sonuç istediğin şey değil. Bu tür hatalar tehlikelidir, çünkü MATLAB seni uyarmaz.

Derece ile çalışmak için iki yol var:

- Adın sonuna `d` gelen fonksiyonlar: `sind`, `cosd`, `tand`
- Açıyı çevirmek: `sin(aci * pi / 180)`

Emin olmak için bildiğin bir değerle dene. `sind(90)` 1 vermeli.

## Çok küçük sayılar

```matlab
disp(sin(pi))
```

```cikti
1.2246e-16
```

Sonuç tam 0 değil, çünkü `pi` bilgisayarda sonlu sayıda basamakla durur. 10⁻¹⁶ büyüklüğündeki değerleri sıfır say.

# Inf, NaN ve yaklaşık sayılar
> Özel değerler

Sıfıra bölmek MATLAB’da hata vermez. Sonuç özel bir değer olur ve kod çalışmaya devam eder.

```matlab
disp(-4 / 0)
disp(0 / 0)
disp(Inf - Inf)
```

```cikti
-Inf
NaN
NaN
```

`Inf` sonsuzdur (infinity). `NaN` "sayı değil" (not a number) demektir ve anlamı olmayan işlemlerden çıkar. `NaN` bulaşıcıdır: içinde `NaN` geçen her hesap yine `NaN` verir. Sonuçta görürsen geriye doğru gidip ilk nerede çıktığını ara.

## Yaklaşık sayılar

Kesirli sayıların çoğu bilgisayarda tam olarak saklanamaz:

```matlab
fark = 0.1 + 0.2 - 0.3;
disp(fark)
```

```cikti
5.5511e-17
```

Fark sıfır olmalıydı ama çok küçük bir artık kaldı. Bu MATLAB’ın değil, bütün bilgisayarların özelliğidir. Uygulama bu yüzden sonuçlarını küçük bir hata payıyla karşılaştırır, `sqrt` yerine başka bir yol kullansan da doğru sayılırsın.

# Formülü koda çevirmek
> Formül yazmak

Kitapta kesir çizgisiyle yazılan bir formül kodda tek satıra iner. Kesir çizgisi aslında gizli bir parantezdir: üstündeki her şey ve altındaki her şey bir bütündür.

(a + b) / (c · d) yazarken iki paranteze de ihtiyacın var:

```matlab
a = 5;
b = 10;
c = 5;
d = 3;
dogru = (a + b) / (c * d);
yanlis = a + b / c * d;
disp(dogru)
disp(yanlis)
```

```cikti
1
11
```

İkinci satır hata vermez, yalnızca başka bir formülü hesaplar.

## Kök ve üs

- Karekökün altındaki her şey `sqrt( )` parantezinin içine girer.
- Üs bir hesapsa onu da paranteze al: 2^(n+1) için `2^(n + 1)`. Yalnız `2^n + 1` yazarsan önce kuvvet alınır, sonra 1 eklenir.

```matlab
n = 3;
disp(2^(n + 1))
disp(2^n + 1)
```

```cikti
16
9
```

## Kontrol etmenin kolay yolu

Formülü kolay sayılarla elle hesapla ve kodun sonucuyla karşılaştır. Uzun formüllerde payı ve paydayı ayrı değişkenlere koymak da işe yarar.

# Logaritma ve büyük oranlar
> Logaritma

`log10(x)`, 10’un kaçıncı kuvvetinin `x` olduğunu söyler:

```matlab
disp(log10(100))
disp(log10(0.01))
disp(log2(8))
```

```cikti
2
-2
3
```

`log` doğal logaritmadır (tabanı e), `log2` ise 2 tabanındadır. Başka bir taban gerekirse taban değiştirirsin: `log(x) / log(5)`.

## Desibel

Elektronikte bir devrenin kazancı çoğu zaman desibel (dB) ile verilir. Gerilim oranı için formül 20 · log10(oran), güç oranı için 10 · log10(oran).

```matlab
oran = 100;
disp(20 * log10(oran))
```

```cikti
40
```

Desibel çarpmaları toplamaya çevirir. Arka arkaya bağlı iki katın kazancı 20 dB ve 40 dB ise toplam 60 dB’dir. Oran 1’den küçükse, yani işaret zayıflıyorsa, değer eksi çıkar.

`log(0)` hata vermez, sonuç `-Inf` olur.

# Kenarlardan açı bulmak
> Ters trigonometri

Açıyı bilip oranı ararken `sin`, `cos`, `tan` kullanırsın. Oranı bilip açıyı arıyorsan tersleri gerekir: `asin`, `acos`, `atan`. Sonuç yine radyandır.

```matlab
karsi = 1;
hipotenus = 2;
aci = asin(karsi / hipotenus) * 180 / pi;
disp(round(aci))
```

```cikti
30
```

Derece veren halleri de var: `asind`, `acosd`, `atand`.

```matlab
disp(atand(1))
```

```cikti
45
```

## atan2

`atan(y / x)` yalnızca oranı görür. (1, 1) ile (-1, -1) noktalarının oranı aynıdır ama yönleri terstir. `atan2(y, x)` iki değeri ayrı aldığı için doğru bölgeyi bulur:

```matlab
disp(atan(-1 / -1) * 180 / pi)
disp(atan2(-1, -1) * 180 / pi)
```

```cikti
45
-135
```

İlki 45, ikincisi -135 derece. Bir noktanın yönünü ararken `atan2` kullan.

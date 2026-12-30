# Hatanın türünü ayırt etmek
> Hata türleri

## Söz dizimi

MATLAB dosyayı çalıştırmadan önce baştan sona okur. Yazım kurallarına uymayan bir yer varsa hiçbir satır çalışmaz:

```hatali
disp('basladi')
x = (3 + 4;
```

`basladi` yazısı ekrana hiç gelmez. Hata satırı her zaman tam yeri göstermez, eksik bir `end` çoğu zaman dosyanın sonunda fark edilir.

## Çalışma sırasında

```hatali
disp('basladi')
x = 3 + y;
```

Bu kez ilk satır çalışır, `y` tanımsız olduğu için ikincide durur.

## Uyarı

Uyarı (warning) hata değildir, kod devam eder. Ama okunmalıdır. Örneğin tekil bir matrisle denklem çözmeye kalkınca MATLAB uyarır ve anlamsız sonuçlar verir.

Kendi kodunda uyarı vermek için `warning('...')`, durdurmak için `error('...')` kullanılır.

# Sık görülen iletiler
> Hata iletileri

**Undefined function or variable 'x'** (Octave: `'x' undefined`)
Ad tanımlı değil. Yazımına, büyük/küçük harfe ve tanımlandığı satırın daha önce çalışıp çalışmadığına bak.

**Arrays have incompatible sizes for this operation** (Octave: `nonconformant arguments`)
Toplanan ya da `.*` ile çarpılan dizilerin boyutları farklı. İkisinin de `size` sonucuna bak.

**Incorrect dimensions for matrix multiplication**
`*` kullandın, belki `.*` gerekiyordu. Gerçekten matris çarpımıysa iç boyutlar uymuyor.

**Index exceeds the number of array elements** (Octave: `out of bound`)
Olmayan bir elemanı okudun.

**Array indices must be positive integers or logical values** (Octave: `subscripts must be either integers 1 to ...`)
İndeks 0, eksi ya da kesirli çıktı.

```hatali
v = [1 2 3];
k = 1.5;
v(k)
```

Uygulama hata sekmesinde bu iletilerin Türkçe açıklamasını da gösterir. MATLAB’ın kendisinde yalnızca İngilizcesi vardır, o yüzden özgün cümlelere alış.

# Ara değerlere bakmak
> Ara değerler

Sonuç yanlışsa hatanın hangi adımda başladığını bulman gerekir. En basit yol geçici satırlar eklemektir:

```matlab
x = 100;
for k = 1:3
    x = x / 2 - 5;
    fprintf('tur %d: x = %.2f\n', k, x)
end
```

```cikti
tur 1: x = 45.00
tur 2: x = 17.50
tur 3: x = 3.75
```

Elle hesapladığın değerlerle tur tur karşılaştırırsın. İlk ayrıldığı yer hatanın yeridir.

Noktalı virgülü geçici olarak silmek de aynı işi görür. `size(x)` ve `class(x)` yazdırmak, değerin kendisini yazdırmaktan çoğu zaman daha öğreticidir.

## Kesme noktası

MATLAB’ın düzenleyicisinde satır numarasına tıklayınca kesme noktası (breakpoint) konur. Kod o satıra gelince durur, değişkenlere bakarsın ve satır satır ilerlersin:

- **Step**: bir satır çalıştır
- **Step In**: çağrılan fonksiyonun içine gir
- **Continue**: sonraki kesme noktasına kadar devam et

`dbstop if error` yazarsan hata çıktığı anda, değişkenler silinmeden durur. Uygulamada kesme noktası yok, burada ara değerleri yazdırarak ilerlersin.

# Bir fazla, bir eksik
> Sınır hataları

Döngülerin ve dilimlerin başı ve sonu en çok hata çıkan yerlerdir.

```hatali
v = [3 6 9];
for k = 1:numel(v)
    fark = v(k+1) - v(k);
end
```

Son turda `v(4)` istenir. Üç elemanda iki fark vardır, döngü `numel(v) - 1` turda bitmeli:

```matlab
v = [3 6 10];
for k = 1:numel(v) - 1
    disp(v(k+1) - v(k))
end
```

```cikti
3
4
```

## İki soru sor

- İlk turda bütün indeksler geçerli mi? `v(k-1)` varsa döngü 2’den başlamalı.
- Son turda bütün indeksler geçerli mi? `v(k+1)` varsa bir eksik bitmeli.

Sınırı elle yazmak yerine `numel(v)` ve `end` kullan. Veri uzayınca ya da kısalınca kod kendini uydurur.

# İleti vermeyen hatalar
> Sessiz hatalar

Kod çalışıyor, sonuç yanlış. Sık görülen sebepler:

- Radyan ve derece karışması
- Birim karışması: mA ile A, mm ile m
- İşlem önceliği: eksik parantez
- `*` yerine `.*` gerekirken ikisinin de çalıştığı kare matrisler
- Satır ile sütunun toplanıp tabloya dönüşmesi
- 0’a bölmeden gelen `Inf` ve `NaN`
- Hazır bir fonksiyonun adını değişkene vermek

Sonuncusunu görelim:

```hatali
sum = 10;
disp(sum([4 5 6]))
```

`sum` artık bir değişken olduğu için parantez, fonksiyon çağrısı değil indeks sayıldı ve olmayan elemanlar istendi. `clear sum` değişkeni siler, fonksiyon geri gelir:

```matlab
sum = 10;
clear sum
disp(sum([4 5 6]))
```

```cikti
15
```

`which sum` bir adın nereden geldiğini söyler.

## Nasıl yakalanır?

- Kolay bir girdiyle dene: 0, 1, eşit iki değer, tek elemanlı dizi.
- Büyüklüğe bak: bir LED’den 300 A geçmez.
- Aynı sonucu ikinci bir yolla hesapla.

# Yanlış girdiyi baştan reddetmek
> error ile durdurmak

Fonksiyonuna anlamsız bir değer gelirse yanlış sonuç üretmek yerine durmak daha iyidir:

```matlab
function P = guc(V, R)
    if R <= 0
        error('Direnc sifirdan buyuk olmali')
    end
    P = V^2 / R;
end
```

```matlab
disp(guc(10, 50))
```

```cikti
2
```

```hatali
P = guc(10, 0);
```

`error` fonksiyonu o anda bitirir. İletiyi okuyan kişi sebebi hemen görür. İletiye beklenen değeri de yaz.

`error` metninde `fprintf` gibi biçim kullanabilirsin: `error('R = %g olamaz', R)`.

## Neyi denetlemeli?

- Boş dizi: `isempty(v)`
- Sayı mı: `isnumeric(v)`
- Uzunluklar aynı mı: `numel(a) ~= numel(b)`

Her şeyi denetlemek gerekmez. Yanlış olunca sessizce yanlış sonuç verecek girdilere öncelik ver.

# try ve catch
> try ve catch

Hata çıkabileceğini bildiğin bir satır varsa kodun durması yerine başka bir yol izlemesini sağlayabilirsin:

```matlab
v = [10 20 30];
try
    x = v(8);
catch h
    x = 0;
    disp('eleman yok')
end
disp(x)
```

```cikti
eleman yok
0
```

`try` içinde hata çıkarsa oradan sonraki satırlar atlanır ve `catch` kısmı çalışır. Hata çıkmazsa `catch` atlanır. `h.message` özgün iletiyi taşır.

## Dikkatli kullan

`try` her hatayı yakalar, yazım hatalarını da. İçine yalnızca riskli satırı koy ve `catch` kısmını boş bırakma, yoksa gerçek bir hatayı saklarsın. Bir `if` ile önceden sorabiliyorsan (dizi yeterince uzun mu?) o daha açıktır.

# Kodunu sınamak
> Sınama

Yazdığın fonksiyonu cevabını bildiğin birkaç değerle dene:

```matlab
f = @(x) x^3 - x;
disp(f(0) == 0)
disp(abs(f(2) - 6) < 1e-9)
```

```cikti
1
1
```

İyi sınama değerleri:

- Elle kolay hesaplanan bir değer
- Sınır değerler: 0, 1, eksi sayı
- Boş ve tek elemanlı dizi
- Fonksiyonun bilinen bir özelliği, örneğin f(-x) = f(x)

`assert(koşul)` koşul yanlışsa hata verir, doğruysa hiçbir şey yapmaz. Bir betiğe birkaç `assert` koyarsan sonradan bir şeyi bozunca hemen haberin olur:

```matlab
assert(isequal(fliplr([1 2 3]), [3 2 1]))
assert(abs(sind(30) - 0.5) < 1e-12)
disp('hepsi gecti')
```

```cikti
hepsi gecti
```

Kesirli sonuçlarda `==` yerine küçük bir pay kullanmayı unutma.

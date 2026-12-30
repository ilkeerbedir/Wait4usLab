# Metin bir vektördür
> Karakter dizisi

```matlab
s = 'Ohm yasasi';
disp(s(1:3))
disp(numel(s))
```

```cikti
Ohm
10
```

Boşluk da bir karakterdir ve sayılır.

## Metnin içinde kesme işareti

Tek tırnak metni bitirdiği için, metnin içinde görünecekse iki kez yazılır:

```matlab
disp('Ali''nin olcumu')
```

```cikti
Ali'nin olcumu
```

## Karakter kodları

Her karakter bilgisayarda bir sayı olarak durur. `double` kodu, `char` karakteri verir:

```matlab
disp(double('AB'))
disp(char(66))
```

```cikti
   65   66
B
```

Bu yüzden metinle hesap yapınca hata çıkmaz, kodlarla hesaplanır:

```matlab
disp('5' + 1)
```

```cikti
54
```

`'5'` karakterinin kodu 53 olduğu için sonuç 54. Beklemediğin büyüklükte bir sayı görürsen bir yerde metin ile sayı karışmıştır.

# Metinleri birleştirmek
> Birleştirme

Köşeli parantez içinde yan yana yazarsın:

```matlab
ad = 'Selin';
disp(['Merhaba ' ad '!'])
```

```cikti
Merhaba Selin!
```

Boşluklar kendiliğinden gelmez, onları metnin içine sen koyarsın.

`+` işareti metinleri birleştirmez. Uzunluklar aynıysa karakter kodlarını toplar, değilse hata verir:

```hatali
ad = 'Selin';
s = ad + 'Kaya';
```

# Sayıdan metne, metinden sayıya
> Sayı ve metin dönüşümü

Metne sayı eklemeden önce onu metne çevirmelisin:

```matlab
n = 12;
disp(['Oda ' num2str(n)])
disp(['Yarim: ' num2str(0.5)])
```

```cikti
Oda 12
Yarim: 0.5
```

`num2str` unutulursa sayı karakter kodu sanılır ve tuhaf bir karakter ya da görünmez bir işaret çıkar.

İkinci değerle biçim verebilirsin:

```matlab
disp(num2str(pi, '%.3f'))
```

```cikti
3.142
```

## Ters yön

```matlab
x = str2double('2.5');
disp(x * 2)
disp(str2double('abc'))
```

```cikti
5
NaN
```

Okuyamadığı metin için `NaN` verir, hata vermez. Sonucu `isnan` ile denetleyebilirsin.

`sscanf('12 15', '%f')` ise metnin içindeki birden çok sayıyı okur ve sütun vektörü verir. Aradaki ayraçları biçimde yazarsın.

# Metinleri karşılaştırmak
> Karşılaştırma

`==` harf harf karşılaştırır, bu yüzden uzunluklar farklı olunca hata verir:

```hatali
'evet' == 'hayir'
```

Metinler için `strcmp` kullanılır. Tek bir cevap verir ve uzunluk farkını sorun etmez:

```matlab
disp(strcmp('evet', 'hayir') + 0)
disp(strcmp('evet', 'evet') + 0)
disp(strcmp('Evet', 'evet') + 0)
disp(strcmpi('Evet', 'evet') + 0)
```

```cikti
0
1
0
1
```

Büyük ve küçük harf farklı sayılır. `strcmpi` bu farkı görmezden gelir (sondaki i, "ignore case").

Fazladan bir boşluk da metni farklı yapar. Klavyeden ya da dosyadan gelen metni karşılaştırmadan önce boşluklarını temizle.

# Boşluk ve harf düzenleme
> Düzenleme

```matlab
s = '   Mavi Kablo ';
disp(length(s))
disp(length(strtrim(s)))
disp(upper('kablo'))
disp(lower('KABLO'))
```

```cikti
14
10
KABLO
kablo
```

`strtrim` baştaki ve sondaki boşlukları atar, ortadakilere dokunmaz.

Fonksiyonlar metnin kendisini değiştirmez, yeni bir metin verir. Sonucu bir değişkene koymayı unutma: `s = strtrim(s);`

`upper` ve `lower` Türkçeye özel i/İ ve ı/I dönüşümünü bilmez. Kodlarda ve dosya adlarında Türkçe karakter kullanmamak bu sorunu baştan önler.

# Aramak ve değiştirmek
> Arama ve değiştirme

`strrep(metin, eski, yeni)` geçen her yeri değiştirir:

```matlab
s = '3,14';
disp(strrep(s, ',', '.'))
disp(strrep('a-b-c', '-', ''))
```

```cikti
3.14
abc
```

İkinci örnekte yeni metin boş, yani işaretler silindi.

`strfind(metin, aranan)` bulunduğu yerlerin sırasını verir:

```matlab
s = 'anahtar';
disp(strfind(s, 'a'))
```

```cikti
   1   3   6
```

Bulamazsa boş dizi verir. Boş olup olmadığını `isempty` ile sorarsın:

```matlab
disp(isempty(strfind('direnc', 'x')) + 0)
```

```cikti
1
```

## Harf saymak

Tek bir karakterle karşılaştırmak her harf için 0/1 verir, toplamı sayıdır:

```matlab
s = 'anahtar';
disp(sum(s == 'a'))
```

```cikti
3
```

# sprintf: metni değişkene yazmak
> sprintf

`sprintf`, `fprintf` ile aynı biçim kodlarını kullanır ama sonucu ekrana yazmaz, değer olarak verir:

```matlab
f = 2500;
s = sprintf('f = %.1f kHz', f / 1000);
disp(s)
```

```cikti
f = 2.5 kHz
```

Başlık, dosya adı ve etiket üretmek için en rahat yol budur. Birkaç değer varsa köşeli parantezle parçaları eklemekten daha okunaklıdır:

```matlab
gun = 3;
saat = 7;
disp(sprintf('kayit_%02d_%02d.txt', gun, saat))
```

```cikti
kayit_03_07.txt
```

`%02d` tek basamaklı sayıların başına 0 koyar. Böylece dosyalar listede doğru sırada durur.

# Metni parçalara ayırmak
> Parçalama

`strsplit` metni ayraçlardan böler:

```matlab
p = strsplit('kirmizi,mavi,yesil', ',');
disp(numel(p))
disp(p{2})
```

```cikti
3
mavi
```

Sonuç bir **hücre dizisidir**, çünkü parçaların uzunlukları farklıdır ve düz bir matrise sığmaz. Elemanına süslü parantezle ulaşırsın: `p{2}`. Hücre dizilerini Programlama bölümünde ayrıntılı göreceksin, burada bu kadarı yeter.

Parçalar sayıysa `str2double` hepsini bir seferde çevirir:

```matlab
v = str2double(strsplit('4,8,15', ','));
disp(sum(v))
```

```cikti
27
```

`strjoin` tersini yapar, parçaları araya ayraç koyarak birleştirir:

```matlab
p = strsplit('2026-12-30', '-');
disp(strjoin(p, '/'))
```

```cikti
2026/12/30
```

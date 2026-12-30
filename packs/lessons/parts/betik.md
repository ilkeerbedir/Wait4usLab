# Betik nasıl çalışır?
> Betik | Yorum

Satırlar sırayla çalışır ve her satır, o ana kadar olanları görür. Aşağıdakileri göremez. Henüz oluşmamış bir değişkeni kullanmak hatadır:

```hatali
sonuc = 2 * x;
x = 5;
```

Bir değişkeni sonradan değiştirmek, ondan daha önce hesaplanmış sonuçları güncellemez:

```matlab
fiyat = 20;
odenecek = 3 * fiyat;
fiyat = 25;
disp(odenecek)
```

```cikti
60
```

Yeni fiyatla hesap istiyorsan `odenecek` satırı `fiyat` değiştikten sonra bir daha çalışmalı.

## Yorumlar

`%` işaretinden satırın sonuna kadar yazılanlar çalışmaz. İnsanlar içindir.

```matlab
t = 0.02;      % periyot, saniye
f = 1 / t;     % frekans, hertz
disp(f)
```

```cikti
50
```

Birimleri yoruma yazmak iyi bir alışkanlıktır, çünkü MATLAB birimleri bilmez. Bir satırı silmeden denemekten çıkarmak için de başına `%` koyabilirsin. Editörde Ctrl + / bunu yapar.

Uzun açıklamalar için `%{` ile `%}` arasına birden çok satır yazılabilir. Bu iki işaret kendi satırlarında tek başına durmalı.

## Uzun satırlar

Bir satır sığmıyorsa sonuna `...` koyup alt satırdan devam edersin:

```matlab
toplam = 1 + 2 + 3 + ...
         4 + 5;
disp(toplam)
```

```cikti
15
```

# disp ile yazdırmak
> disp

`disp` parantez içindeki değeri yazar ve alt satıra geçer. Sayı da verebilirsin, metin de.

```matlab
disp('Olcum bitti')
disp(2.5)
```

```cikti
Olcum bitti
2.5000
```

Tırnak içindeki şey metindir, hesaplanmaz. `disp('3 + 4')` ekrana `3 + 4` yazar, `disp(3 + 4)` ise 7.

Kesirli sayılar noktadan sonra dört basamakla görünür, 2.5 yerine 2.5000 yazar. Octave büyük sayılarda daha az basamak gösterebilir. Değer iki durumda da aynıdır.

## Metinle sayıyı yan yana yazmak

Köşeli parantez metinleri uç uca ekler. Sayıyı eklemeden önce `num2str` ile metne çevirmelisin:

```matlab
kat = 7;
disp(['Kat: ' num2str(kat)])
```

```cikti
Kat: 7
```

`num2str` yazmazsan hata çıkmaz, ama sayı bir karakter koduna dönüşür ve ekranda görünmez ya da tuhaf bir işaret olur. `Kat:` yazısından sonraki boşluğu da metnin içine sen koyarsın.

# fprintf ile biçim vermek
> fprintf

`fprintf` iki şey alır: içinde boşluklar bulunan bir metin ve o boşluklara girecek değerler.

```matlab
adet = 3;
kutle = 0.25;
fprintf('%d parca, toplam %.2f kg\n', adet, adet * kutle)
```

```cikti
3 parca, toplam 0.75 kg
```

`%` ile başlayan işaretlerin yerine virgülden sonraki değerler sırayla girer:

- `%d` tam sayı
- `%f` kesirli sayı, `%.2f` noktadan sonra iki basamak
- `%g` kısa yazım, gereksiz sıfırları atar
- `%s` metin

`%.2f` basamak sayısını sabit tutar. Sonuç 3 olsa bile 3.00 yazar, böylece alt alta gelen satırlar düzgün durur.

```matlab
fprintf('%.1f\n', 3)
fprintf('%.3f\n', 2 / 3)
```

```cikti
3.0
0.667
```

## Satır sonu

`fprintf` kendiliğinden alt satıra geçmez, bunu `\n` ile sen istersin. Unutursan sonraki çıktı aynı satıra yapışır:

```matlab
fprintf('bir')
fprintf('iki\n')
fprintf('uc\n')
```

```cikti
biriki
uc
```

`\n` yalnızca `fprintf`’in metni içinde çalışır, `disp` onu olduğu gibi yazar. Yüzde işaretinin kendisini yazmak için `%%` kullanılır.

## %d ve kesirli sayılar

`%d` yerine kesirli bir sayı gelirse MATLAB biçimi kendisi değiştirir ve beklemediğin bir yazı çıkar. Sonucun tam sayı olacağından emin değilsen `%f` ya da `%g` kullan.

# format: ekranda kaç basamak?
> format

`format long` ekranda daha çok basamak gösterir, `format short` eski haline döner.

```matlab
format long
disp(pi)
format short
disp(pi)
```

```cikti
3.141592653589793
3.1416
```

Değişen yalnızca görüntüdür. `pi` iki durumda da aynı doğrulukla saklanır, hesaplar da aynı çıkar. Bunun tersi de doğru: ekranda 0.3333 görünen sayıyı 3 ile çarparsan 0.9999 değil 1 bulursun.

```matlab
x = 1 / 3;
disp(3 * x)
```

```cikti
1
```

Değeri gerçekten yuvarlamak istiyorsan `round` kullanırsın, `format` bunu yapmaz.

# Hata iletisini okumak
> Hata okuma

Hatalar iki çeşittir.

**Yazım hatası**: satır MATLAB kurallarına uymuyor. Kapanmamış tırnak, eksik parantez gibi. MATLAB betiği çalıştırmadan önce tamamını okuduğu için hata son satırda bile olsa hiçbir satır çalışmaz.

```hatali
disp('basladi')
x = (3 + 4;
```

Burada `basladi` yazısını da göremezsin.

**Çalışma hatası**: satır kurala uygun ama yapılamıyor. Tanımsız bir ad gibi. Bu kez hatadan önceki satırlar çalışmış olur ve çıktıları ekranda durur.

```hatali
disp('basladi')
y = x + 1;
```

## Nereye bakmalı?

- Satır numarasına. Alttaki Hatalar sekmesinde hataya tıklarsan imleç o satıra gider.
- Tırnak içindeki ada. `'x'` için tanımsız diyorsa, `x` adına hiç değer verilmemiş ya da başka türlü yazılmıştır.
- Yalnızca ilk hataya. Onu düzelt, yeniden çalıştır.

En sık karşına çıkacak ileti budur:

- MATLAB: `Unrecognized function or variable 'x'.`
- Octave: `'x' undefined`

İkisi de "x adında bir şey bilmiyorum" der. Önce harfleri kontrol et, sonra o değişkene daha yukarıda değer verip vermediğine bak.

Bazen hata gösterilen satırda değil, ondan önceki satırda başlar. Satır doğru görünüyorsa bir üstüne bak.

# fprintf ile hizalı tablo
> Genişlik ve özel işaretler

`%.2f` yalnızca noktadan sonraki basamağı ayarlar. Noktadan önce yazdığın sayı ise değere ayrılan en az genişliktir:

```matlab
fprintf('%8.2f\n', 3.5)
fprintf('%8.2f\n', 1250)
```

```cikti
    3.50
 1250.00
```

İki değer de 8 karakterlik alana sağa yaslandı, noktalar alt alta geldi. Sola yaslamak için genişliğin önüne eksi konur: `%-8.2f`.

Tam sayılarda da aynı kural geçerli. Başa sıfır koymak istersen genişliğin önüne 0 yazarsın, saat yazarken işe yarar:

```matlab
fprintf('%02d:%02d\n', 9, 5)
```

```cikti
09:05
```

## Özel işaretler

Bazı karakterlerin `fprintf` içinde özel anlamı var, kendilerini yazdırmak için iki kez yazılırlar:

- `%%` tek bir yüzde işareti
- `\\` tek bir ters bölü
- `''` tek tırnak

```matlab
fprintf('Doluluk: %%%d\n', 75)
fprintf('Ali''nin notu\n')
```

```cikti
Doluluk: %75
Ali'nin notu
```

`\t` ise bir sonraki sütuna atlar.

# Uzun satırlar ve düzen
> Kod düzeni

Uzun bir hesabı bölmek için satırın sonuna üç nokta koyarsın. MATLAB satırın aşağıda sürdüğünü anlar:

```matlab
toplam = 120 + 80 ...
       + 45 + 5;
disp(toplam)
```

```cikti
250
```

Üç nokta yoksa ilk satır orada biter, ikinci satır da ayrı bir komut sayılır.

## Okunur kod için birkaç alışkanlık

- Betiğin başına ne yaptığını anlatan bir yorum yaz.
- Girdileri en üste topla. Değer değişince aşağıyı aramak gerekmez.
- İşaretlerin iki yanına boşluk koy: `a = b + c`.
- Yorumda kodun ne yaptığını değil, neden yaptığını yaz. `x = x + 1; % x bir artar` kimseye bir şey anlatmaz.

```matlab
% Pil ömrü tahmini
kapasite = 2400;    % mAh
akim = 80;          % mA

saat = kapasite / akim;
fprintf('%d saat\n', saat)
```

```cikti
30 saat
```

## Bölümler

`%%` ile başlayan satır betiği bölümlere ayırır. MATLAB’ın düzenleyicisinde Ctrl + Enter yalnızca o bölümü çalıştırır. Uzun betikleri parça parça denemek için kullanışlıdır.

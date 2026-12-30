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

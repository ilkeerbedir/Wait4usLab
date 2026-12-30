Tek tırnak içine yazılan her şey bir karakter dizisidir (char array). Sayı vektörleri nasıl sayılardan oluşuyorsa, metin de karakterlerden oluşan bir satır vektörüdür.

```matlab
s = 'devre';
disp(length(s))
disp(s(1))
disp(s(end:-1:1))
```

```cikti
5
d
erved
```

Yani indeksleme, `end`, `length`, köşeli parantezle birleştirme ve mantıksal diziler burada da aynen çalışır.

## Mühendislikte metin ne işe yarar?

- Dosya adı üretmek: `olcum1.txt`, `olcum2.txt`...
- Grafiklere başlık ve etiket yazmak
- Metin olarak gelen veriyi sayıya çevirmek

## Çift tırnak hakkında

Yeni MATLAB sürümlerinde çift tırnakla yazılan ayrı bir metin türü (string) daha var. Bu uygulamada yalnızca tek tırnak kullanılıyor, çünkü her sürümde ve Octave’da aynı davranıyor. Çift tırnaklı metinler birleştirme ve uzunlukta farklı sonuç verir, internette bulduğun örnekleri okurken buna dikkat et.

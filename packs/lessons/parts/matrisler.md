# Matris oluşturmak
> Oluşturma

Köşeli parantez içinde satırları noktalı virgülle ayırırsın:

```matlab
B = [2 0; 1 5; 7 3];
disp(B)
```

```cikti
   2   0
   1   5
   7   3
```

Uzun matrisleri alt alta yazmak daha okunaklıdır. Köşeli parantez açıkken alt satıra geçmek de yeni satır sayılır:

```matlab
B = [2 0
     1 5
     7 3];
disp(size(B))
```

```cikti
   3   2
```

Her satırda aynı sayıda eleman olmalı, yoksa hata alırsın:

```hatali
C = [1 2 3; 4 5];
```

Denemeler için hazır bir matris isterken `magic(n)` kullanışlıdır. Satırlarının, sütunlarının ve köşegenlerinin toplamı aynı olan bir sihirli kare verir:

```matlab
disp(magic(3))
```

```cikti
   8   1   6
   3   5   7
   4   9   2
```

# Boyutu öğrenmek
> Boyut

```matlab
A = [1 2 3 4; 5 6 7 8];
disp(size(A))
disp(size(A, 1))
disp(size(A, 2))
disp(numel(A))
```

```cikti
   2   4
2
4
8
```

- `size(A)` iki sayıyı birden verir.
- `size(A, 1)` yalnızca satır, `size(A, 2)` yalnızca sütun sayısıdır.
- `numel(A)` toplam eleman sayısıdır.

`length(A)` en uzun kenarı verir, yani bazen satır bazen sütun sayısını. Matrislerde `size` kullanmak daha güvenlidir.

İki sonucu ayrı değişkenlere de alabilirsin:

```matlab
A = [1 2 3 4; 5 6 7 8];
[satir, sutun] = size(A);
disp(satir)
disp(sutun)
```

```cikti
2
4
```

# Satır, sütun ve parça seçmek
> Satır ve sütun seçmek

`A(satır, sütun)` tek eleman verir. İkisinden birinin yerine `:` yazarsan "hepsi" demiş olursun:

```matlab
A = [1 2 3; 4 5 6; 7 8 9];
disp(A(2, 3))
disp(A(2, :))
disp(A(:, 1))
```

```cikti
6
   4   5   6
   1
   4
   7
```

`A(2, :)` ikinci satırın tamamı, `A(:, 1)` birinci sütunun tamamıdır.

## Dikdörtgen bir parça

İki yerde de aralık yazabilirsin, kesişimleri gelir:

```matlab
A = [1 2 3; 4 5 6; 7 8 9];
disp(A(1:2, 2:3))
disp(A(end, end))
```

```cikti
   2   3
   5   6
9
```

## Değiştirmek ve silmek

Vektörlerdeki kurallar geçerli. Bir satırı sıfırlayabilir, bir sütunu silebilirsin:

```matlab
A = [1 2 3; 4 5 6];
A(1, :) = 0;
A(:, 2) = [];
disp(A)
```

```cikti
   0   0
   4   6
```

`A(:)` ise bütün elemanları tek bir sütuna dizer. Sıra sütun sütundur: önce birinci sütun, sonra ikincisi.

# Hazır matrisler
> Hazır matrisler

Elemanları tek tek yazmak istemediğin matrisler için hazır fonksiyonlar var:

```matlab
disp(zeros(2, 3))
disp(ones(2, 2))
disp(eye(3))
```

```cikti
   0   0   0
   0   0   0
   1   1
   1   1
Diagonal Matrix

   1   0   0
   0   1   0
   0   0   1
```

- `zeros(m, n)` sıfırlar
- `ones(m, n)` birler
- `eye(n)` birim matris, köşegeni 1 (İngilizce "I" harfinin okunuşundan)
- `rand(m, n)` 0 ile 1 arasında rastgele sayılar

Tek sayı yazarsan kare matris çıkar: `zeros(3)` 3x3’tür. Bunları bir sayıyla çarparak istediğin değere getirebilirsin:

```matlab
disp(7 * ones(1, 4))
```

```cikti
   7   7   7   7
```

`zeros` en çok yer hazırlamak için kullanılır: sonucu dolduracağın matrisi önce doğru boyutta sıfırlarla açarsın.

`diag` köşegenle çalışır. Matris verirsen köşegenini alır, vektör verirsen köşegeni o olan bir matris kurar:

```matlab
disp(diag([4 5 6]))
```

```cikti
Diagonal Matrix

   4   0   0
   0   5   0
   0   0   6
```

# Transpoz ve matris çarpımı
> Transpoz ve çarpım

`A'` satırlarla sütunları değiştirir:

```matlab
A = [1 2 3; 4 5 6];
disp(A')
```

```cikti
   1   4
   2   5
   3   6
```

## Matris çarpımı

`*`, lineer cebirdeki matris çarpımıdır. Soldakinin her satırı, sağdakinin her sütunuyla çarpılıp toplanır.

```matlab
A = [1 2; 3 4];
x = [10; 1];
disp(A * x)
```

```cikti
   12
   34
```

İlk satır: 1 · 10 + 2 · 1 = 12. İkinci satır: 3 · 10 + 4 · 1 = 34.

## Hangi boyutlar çarpılır?

İçteki iki sayı eşit olmalı, sonucun boyutunu dıştakiler verir: (2x3)(3x4) = 2x4. Uymazsa hata alırsın:

```hatali
A = [1 2; 3 4];
x = [10 1];
y = A * x;
```

Burada `x` 1x2, yani içteki sayılar 2 ve 1. `x'` yazıp sütuna çevirince sorun çözülür.

Sıra da önemlidir: `A * B` ile `B * A` genelde farklı sonuç verir. Elemanları karşılıklı çarpmak istiyorsan başka bir işaret gerekir, onu bir sonraki konuda göreceksin.

# Satır ve sütun toplamları
> Satır ve sütun özetleri

`sum`, `mean`, `max` ve `min` bir matriste **her sütun için** ayrı sonuç verir:

```matlab
A = [1 2 3; 4 5 6];
disp(sum(A))
disp(max(A))
```

```cikti
   5   7   9
   4   5   6
```

Satır boyunca istersen yönü ikinci değer olarak yazarsın:

```matlab
A = [1 2 3; 4 5 6];
disp(sum(A, 2))
disp(mean(A, 2))
```

```cikti
    6
   15
   2
   5
```

1 satırlar boyunca aşağı, 2 sütunlar boyunca sağa doğru gitmek demektir. Karıştırırsan sonucun boyutuna bak: 2x3 bir matriste her satır için bir sonuç 2x1, her sütun için bir sonuç 1x3 olur.

`max` ile `min` için yön üçüncü sıradadır, araya boş köşeli parantez girer: `max(A, [], 2)`.

## Bütün matris için tek sayı

```matlab
A = [1 2 3; 4 5 6];
disp(sum(sum(A)))
disp(max(A(:)))
```

```cikti
21
6
```

Ya fonksiyonu iki kez kullan ya da `A(:)` ile matrisi önce tek sütuna çevir. Kare matrislerde köşegen toplamı için `trace(A)` var.

# Matrisleri birleştirmek
> Birleştirme

Köşeli parantez matrisleri de birleştirir. Boşluk yan yana, noktalı virgül alt alta koyar:

```matlab
A = [1 2; 3 4];
disp([A [5; 6]])
disp([A; 7 8])
```

```cikti
   1   2   5
   3   4   6
   1   2
   3   4
   7   8
```

Yan yana koyarken satır sayıları, alt alta koyarken sütun sayıları aynı olmalı.

## Tablo hazırlamak

Zaman ve ölçüm çoğu zaman iki satır vektörü olarak elindedir. Tablo için onları sütuna çevirip yan yana koyarsın:

```matlab
t = [0 1 2];
v = [5 7 6];
tablo = [t' v'];
disp(tablo)
```

```cikti
   0   5
   1   7
   2   6
```

Her satırda bir an ve o andaki ölçüm var. Dosyaya yazarken ve grafik çizerken bu düzen işini kolaylaştırır.

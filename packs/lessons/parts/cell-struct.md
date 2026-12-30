# Hücre dizisi oluşturmak
> Hücre dizisi

Süslü parantezle, elemanları virgülle ayırarak:

```matlab
c = {3, 'pil', [1 2 3 4]};
disp(size(c))
disp(class(c))
```

```cikti
   1   3
cell
```

1x3 bir hücre dizisi. İçindekilerin boyutu ve türü farklı olabilir.

Boş hücrelerle başlayıp sonradan da doldurabilirsin:

```matlab
c = cell(1, 2);
c{1} = 'bir';
c{2} = 100;
disp(c{1})
```

```cikti
bir
```

## Neden köşeli parantez olmaz?

Köşeli parantez parçaları tek bir diziye birleştirir. Metinleri yan yana koyarsan yapışırlar:

```matlab
x = ['led' 'pil'];
c = {'led', 'pil'};
disp(numel(x))
disp(numel(c))
```

```cikti
6
2
```

İlkinde 6 karakterlik tek bir metin, ikincisinde 2 ayrı metin var.

# Kutuyu açmak: { } ve ( )
> Hücrenin içi

Bu konunun en çok karıştırılan yeri burası.

- `c{2}` ikinci kutunun **içindekini** verir.
- `c(2)` ikinci kutunun **kendisini**, yani 1x1’lik bir hücre dizisi verir.

```matlab
c = {5, 'volt', [7 8 9]};
disp(class(c{1}))
disp(class(c(1)))
disp(c{3}(2))
```

```cikti
double
cell
8
```

Son satır iki adım: önce üçüncü kutuyu aç, sonra içindeki vektörün 2. elemanını al.

Kutunun kendisiyle hesap yapamazsın:

```hatali
c = {5, 'volt'};
x = c(1) + 1;
```

## ( ) ne zaman gerekir?

Birkaç kutuyu birden seçerken ya da silerken: `c(1:2)` ilk iki kutudan oluşan yeni bir hücre dizisi verir, `c(2) = []` ikinci kutuyu siler.

`c{:}` bütün kutuların içindekileri art arda verir. Hepsi sayıysa `[c{:}]` ile vektöre çevrilir:

```matlab
c = {4, 7, 1};
disp(sum([c{:}]))
```

```cikti
12
```

# Her hücreye aynı işi yapmak
> Hücrelerde döngü

Döngüyle dolaşmak için `numel` ve süslü parantez yeter:

```matlab
c = {'kirmizi', 'mavi', 'sari'};
for k = 1:numel(c)
    fprintf('%s: %d harf\n', c{k}, length(c{k}))
end
```

```cikti
kirmizi: 7 harf
mavi: 4 harf
sari: 4 harf
```

## cellfun

Her kutuya tek bir fonksiyon uygulayıp sonuçları sayı dizisi olarak almak için `cellfun` kullanılır:

```matlab
c = {'kirmizi', 'mavi', 'sari'};
disp(cellfun(@numel, c))
disp(cellfun(@(s) s(1) == 'm', c) + 0)
```

```cikti
   7   4   4
   0   1   0
```

Sonuç sayı değil de metin ya da dizi olacaksa `'UniformOutput', false` yazılır, o zaman sonuç da hücre dizisi olur:

```matlab
c = {'led', 'pil'};
d = cellfun(@upper, c, 'UniformOutput', false);
disp(d{2})
```

```cikti
PIL
```

Sayı dizilerinin elemanları için aynı işi `arrayfun` yapar.

# Metin listesinde aramak
> Hücrelerde arama

`strcmp` bir hücre dizisiyle bir metni karşılaştırabilir. Her kutu için bir cevap verir:

```matlab
liste = {'led', 'pil', 'kablo'};
disp(strcmp(liste, 'pil') + 0)
disp(find(strcmp(liste, 'kablo')))
```

```cikti
   0   1   0
3
```

"Listede var mı?" sorusu için `any` ya da `ismember`:

```matlab
liste = {'led', 'pil', 'kablo'};
disp(any(strcmp(liste, 'motor')) + 0)
disp(ismember('led', liste) + 0)
```

```cikti
0
1
```

`liste == 'pil'` yazamazsın, `==` hücre dizileriyle çalışmaz.

# Struct: adı olan alanlar
> Struct

Nokta ile alan ekledikçe struct oluşur:

```matlab
r.ad = 'R7';
r.ohm = 220;
r.tolerans = 0.05;
enaz = r.ohm * (1 - r.tolerans);
disp(enaz)
```

```cikti
209
```

Alanlar sıradan değişkenler gibi okunur ve değiştirilir. Olmayan bir alanı okumak hata verir, olmayan bir alana yazmak ise yeni alan ekler. Bu yüzden alan adındaki bir yazım hatası sessizce yeni bir alan oluşturabilir.

Hepsini tek satırda kurmak için `struct` fonksiyonu var, ad ve değer sırayla yazılır:

```matlab
r = struct('ad', 'R8', 'ohm', 330);
disp(r.ohm)
```

```cikti
330
```

## İç içe

Bir alan da struct olabilir, noktalar art arda gelir:

```matlab
devre.ad = 'filtre';
devre.C.deger = 1e-6;
devre.C.birim = 'F';
disp(devre.C.birim)
```

```cikti
F
```

# Struct dizisi
> Struct dizisi

Aynı alanları olan kayıtlar bir dizi oluşturur. Sıra numarası yuvarlak parantezle, alan noktayla yazılır:

```matlab
p(1).ad = 'led';
p(1).adet = 40;
p(2).ad = 'pil';
p(2).adet = 6;
disp(p(2).ad)
disp(numel(p))
```

```cikti
pil
2
```

## Bir alanı topluca almak

`p.adet` bütün kayıtların değerini art arda verir. Sayılar için köşeli, metinler için süslü parantezle toplarsın:

```matlab
p = struct('ad', {'led', 'pil', 'fan'}, 'adet', {40, 6, 2});
disp([p.adet])
adlar = {p.ad};
disp(adlar{3})
```

```cikti
   40    6    2
fan
```

`struct` fonksiyonuna değerleri hücre dizisi olarak verince her hücre ayrı bir kayıt oldu.

## Seçmek ve eklemek

Mantıksal indeks burada da çalışır:

```matlab
p = struct('ad', {'led', 'pil', 'fan'}, 'adet', {40, 6, 2});
az = p([p.adet] < 10);
disp(numel(az))
p(end+1) = struct('ad', 'kart', 'adet', 1);
disp(numel(p))
```

```cikti
2
4
```

Eklenen kaydın alanları diğerleriyle aynı olmalı.

# Alan adlarıyla çalışmak
> Alan adları

`fieldnames` alanların adlarını hücre dizisi olarak, `isfield` bir alanın olup olmadığını verir:

```matlab
a.hiz = 5;
a.sure = 12;
f = fieldnames(a);
disp(f{1})
disp(isfield(a, 'yol') + 0)
```

```cikti
hiz
0
```

## Adı değişkende olan alan

Alan adı bir değişkenin içindeyse parantezle yazılır:

```matlab
a.hiz = 5;
a.sure = 12;
alan = 'sure';
disp(a.(alan))
```

```cikti
12
```

Bu yazım bütün alanları bir döngüde dolaşmayı sağlar. `rmfield(a, 'hiz')` ise bir alanı siler ve yeni struct’ı verir.

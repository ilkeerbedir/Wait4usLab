# İlk fonksiyon dosyan
> Fonksiyon dosyası

`kilometre.m` adlı bir dosya düşün:

```matlab
function km = kilometre(mil)
    km = 1.609 * mil;
end
```

Betikten şöyle çağrılır:

```matlab
uzaklik = kilometre(10);
disp(round(uzaklik))
```

```cikti
16
```

Olanlar sırayla:

1. `mil` değişkeni 10 değerini alır.
2. İçerideki satırlar çalışır, `km` 16.09 olur.
3. `km` değeri dışarı verilir ve `uzaklik` adına bağlanır.

Çağıranın kullandığı adla (`uzaklik`) fonksiyonun içindeki ad (`km`) aynı olmak zorunda değil.

## Dosya adı

MATLAB `kilometre(10)` görünce `kilometre.m` dosyasını arar. Dosyanın adı ile fonksiyonun adı farklıysa dosyanın adı geçerli olur, bu da kafa karıştırır. İkisini aynı tut.

Yeni MATLAB sürümlerinde bir betiğin en altına da fonksiyon yazılabilir. Başka dosyalardan çağrılamadıkları için burada her fonksiyonu kendi dosyasına yazıyoruz.

## Açıklama satırı

İlk satırın hemen altına yazdığın yorum, `help kilometre` yazınca görünür. Bir cümle yeter: ne alır, ne verir, hangi birimle.

# Girdiler ve sonuç
> Girdi ve çıktı

Birden çok girdi virgülle ayrılır. Sıraları önemlidir:

```matlab
function v = hiz(yol, sure)
    v = yol ./ sure;
end
```

```matlab
disp(hiz(100, 4))
disp(hiz([30 80], [1 2]))
```

```cikti
25
   30   40
```

`hiz(100, 4)` ile `hiz(4, 100)` farklı sonuç verir. Hangi sıranın geçerli olduğunu ilk satır belirler.

## Vektör de gelebilir

İkinci çağrıda iki yol ve iki süre verildi, iki hız çıktı. Fonksiyonda `.*`, `./` ve `.^` kullanırsan aynı fonksiyon hem tek sayıyla hem vektörle çalışır. Baştan böyle yazmak iyi bir alışkanlıktır.

## Sonuca her yolda değer ver

```matlab
function s = isaretli(x)
    if x > 0
        s = 1;
    end
end
```

```matlab
disp(isaretli(5))
```

```cikti
1
```

```hatali
y = isaretli(-2);
```

İkinci çağrıda koşul yanlış çıkar, `s` hiç değer almaz ve çağıran satırda hata oluşur. Ya `else` ekle ya da başta `s = 0;` yaz.

`return` komutu fonksiyonu o anda bitirir. Zorunlu değildir, `end` satırına gelince fonksiyon kendiliğinden biter.

# Birden çok sonuç vermek
> Birden çok çıktı

Sonuçlar köşeli parantez içinde sıralanır:

```matlab
function [bolum, kalan] = bol(a, b)
    bolum = floor(a / b);
    kalan = mod(a, b);
end
```

Çağırırken de aynı biçim kullanılır:

```matlab
[q, r] = bol(17, 5);
disp(q)
disp(r)
```

```cikti
3
2
```

Yalnızca ilkini istersen `q = bol(17, 5);` yeter, ikinci sonuç atılır.

Yalnızca ikincisini istersen ilkinin yerine `~` koyarsın: `[~, r] = bol(17, 5);`

Hazır fonksiyonların çoğu da böyledir:

```matlab
v = [4 9 2];
[deger, yer] = max(v);
[sirali, sira] = sort(v);
disp(yer)
disp(sirali)
disp(sira)
```

```cikti
2
   2   4   9
   3   1   2
```

`sort` ikinci sonuç olarak elemanların eski yerlerini verir. İkinci bir vektörü aynı sıraya dizmek için kullanılır.

# Her fonksiyonun kendi alanı var
> Yerel değişken

Fonksiyon çağrılınca MATLAB ona boş bir çalışma alanı açar. İçeride oluşturulan değişkenler dışarıdan görünmez, dışarıdakiler de içeriden görünmez.

```matlab
function y = ikikati(x)
    ara = 2 * x;
    y = ara;
end
```

```matlab
ara = 100;
z = ikikati(4);
disp(z)
disp(ara)
```

```cikti
8
100
```

Betikteki `ara` bu çağrıdan etkilenmedi. Fonksiyonun içindeki `ara` başka bir değişkendi ve fonksiyon bitince yok oldu.

## Betikle farkı

Betik, çağrıldığı yerin çalışma alanını kullanır: değişkenleri görür ve değiştirir. Fonksiyon ise yalnızca girdilerini bilir. Bir fonksiyonun içinde "Undefined" hatası alıyorsan çoğu zaman dışarıdaki bir değişkeni girdi olarak vermeyi unutmuşsundur.

## Girdiyi değiştirmek

İçeride `x = x + 1` yazman dışarıdaki değişkeni değiştirmez, çünkü fonksiyon kendi kopyasıyla çalışır. Değişen değeri dışarı vermek için sonuç olarak yazmalısın.

Yalıtım işini kolaylaştırır: fonksiyonu yazarken başka yerde hangi adların kullanıldığını düşünmen gerekmez.

# Verilmeyen girdiler: nargin
> Varsayılan değer

`nargin`, fonksiyonun kaç değerle çağrıldığını söyler. Yazılmayan girdiye içeride bir değer verebilirsin:

```matlab
function F = agirlik(m, g)
    if nargin < 2
        g = 9.81;
    end
    F = m * g;
end
```

```matlab
fprintf('%.1f N\n', agirlik(10))
fprintf('%.1f N\n', agirlik(10, 1.62))
```

```cikti
98.1 N
16.2 N
```

İlki Dünya’daki, ikincisi Ay’daki ağırlık.

Hazır fonksiyonlarda da aynı şeyi görürsün. `linspace(0, 1)` nokta sayısını yazmayınca 100 kabul eder.

`exist('g', 'var')` de bir değişkenin tanımlı olup olmadığını söyler, ama `nargin` daha açıktır.

# Tek satırlık fonksiyonlar
> Anonim fonksiyon

Kısa formüller için dosya açmak gerekmez. `@` işaretiyle betiğin içinde fonksiyon oluşturursun:

```matlab
f = @(x) x .^ 2 - 3;
disp(f(5))
disp(f([0 1 2]))
```

```cikti
22
  -3  -2   1
```

`@(x)` girdiyi, sonrası hesabı verir. Birden çok girdi de olabilir:

```matlab
guc = @(V, R) V .^ 2 ./ R;
disp(guc(10, 50))
```

```cikti
2
```

## Dışarıdaki değerler

Formülün içinde girdi olmayan bir ad varsa, o anki değeri kopyalanır ve öyle kalır:

```matlab
a = 3;
f = @(x) a * x;
a = 100;
disp(f(2))
```

```cikti
6
```

Sonuç 6. `a` sonradan değişse de fonksiyon eskisini kullanır.

## Hazır fonksiyona ad vermek

`g = @sin;` yazınca `g(0)` ile `sin(0)` aynı olur. Kök bulma, integral ve diferansiyel denklem çözen fonksiyonlar senden bir fonksiyon ister, onlara hep `@` ile verirsin.

Anonim fonksiyonun içine `if` ya da döngü yazılamaz. Gerekirse dosya aç.

# Kendini çağıran fonksiyon
> Özyineleme

Bir fonksiyon kendini de çağırabilir. Buna özyineleme (recursion) denir. İki parçası olmalı:

- Durma durumu: cevabı doğrudan bilinen en küçük durum.
- Küçültme: sorunu biraz daha küçük bir haliyle kendine sormak.

1’den n’e kadar olan sayıların toplamı:

```matlab
function s = topla(n)
    if n == 1
        s = 1;
    else
        s = n + topla(n - 1);
    end
end
```

```matlab
disp(topla(4))
```

```cikti
10
```

Hesap şöyle açılır: 4 + topla(3) = 4 + 3 + topla(2) = 4 + 3 + 2 + topla(1) = 10.

Durma durumu olmazsa ya da ona hiç ulaşılmazsa fonksiyon kendini durmadan çağırır. MATLAB belli bir derinlikte (500) hata verip durdurur.

MATLAB’da döngüyle kolayca yazılan bir iş için özyineleme daha yavaştır. Sorunun kendisi iç içe parçalardan oluşuyorsa kullan.

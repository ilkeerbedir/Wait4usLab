# if ve end
> if

```matlab
v = -3;
if v < 0
    v = 0;
end
disp(v)
```

```cikti
0
```

Koşul doğruysa aradaki satırlar çalışır, yanlışsa hepsi atlanır. `end` sonrası her durumda devam eder.

## Koşul bir sorudur

Koşulda karşılaştırma işaretleri kullanılır: `==`, `~=`, `<`, `<=`, `>`, `>=`. Tek `=` atamadır ve burada yeri yoktur:

```hatali
x = 4;
if x = 4
    disp('dort')
end
```

## Doğru sayılan değerler

Koşul aslında bir sayıdır. 0 yanlış, sıfırdan farklı her şey doğru sayılır. Yine de `if x ~= 0` yazmak, `if x` yazmaktan daha açıktır.

# İki yol: else
> else

`else`, koşul yanlış olduğunda çalışacak kısmı verir:

```matlab
stok = 0;
if stok > 0
    durum = 'var';
else
    durum = 'yok';
end
disp(durum)
```

```cikti
yok
```

`else` yanına koşul yazılmaz, "geriye kalan her şey" demektir.

## Sınır değerler

Yazdığın her koşulda tam sınırdaki değeri dene. "18 ve üstü" `>= 18`, "18’den büyük" `> 18` demektir. Hataların büyük kısmı tam bu tek değerde çıkar.

## Değişken her yolda tanımlansın

`else` kısmını yazmazsan ve koşul yanlış çıkarsa `durum` hiç oluşmaz. Sonraki satırda "Undefined" hatası alırsın. Ya `else` yaz ya da `if` öncesinde bir başlangıç değeri ver.

# İkiden fazla durum: elseif
> elseif

```matlab
hiz = 95;
if hiz > 120
    ceza = 2000;
elseif hiz > 90
    ceza = 800;
else
    ceza = 0;
end
disp(ceza)
```

```cikti
800
```

Koşullar yukarıdan aşağıya denenir. **İlk doğru olan** çalışır ve gerisine bakılmaz.

## Sıra önemli

95 hem 90’dan büyük hem de "120’den büyük değil". İkinci koşulda ayrıca `hiz <= 120` yazmaya gerek yok, çünkü ilk koşul yanlış çıktığı için oraya gelindi.

Sınırları büyükten küçüğe `>` ile ya da küçükten büyüğe `<` ile sırala. Karıştırırsan geniş olan koşul diğerlerini yutar.

`elseif` bitişik yazılır. `else if` diye ayırırsan yeni bir `if` açmış olursun ve fazladan bir `end` gerekir.

# Koşulları birleştirmek
> Mantıksal birleştirme

Tek değerlerle çalışırken "ve" için `&&`, "veya" için `||` kullanılır:

```matlab
yas = 20;
ogrenci = 1;
if yas < 26 && ogrenci == 1
    disp('indirimli')
end
```

```cikti
indirimli
```

## Kısa devre

`&&` soldan başlar. Sol taraf yanlışsa sağ tarafa hiç bakmaz. `||` ise sol taraf doğruysa durur. Bundan faydalanabilirsin:

```matlab
v = [];
if ~isempty(v) && v(1) > 0
    disp('ilk eleman arti')
else
    disp('bos ya da arti degil')
end
```

```cikti
bos ya da arti degil
```

`v` boş olduğu için `v(1)` hiç okunmadı, hata çıkmadı. Koruma koşulu solda olmalı.

## & mi, && mi?

- Diziler ve mantıksal indeks: `&` ve `|`
- `if` ve `while` içindeki tek cevaplar: `&&` ve `||`

Aralık sorarken burada da iki koşul yazılır: `x >= 0 && x <= 10`.

# switch: tek değer, birçok seçenek
> switch

Aynı değişkeni art arda birkaç değerle karşılaştırıyorsan `switch` daha derli topludur:

```matlab
renk = 'sari';
switch renk
    case 'kirmizi'
        disp('dur')
    case 'yesil'
        disp('gec')
    otherwise
        disp('dikkat')
end
```

```cikti
dikkat
```

- `case` satırları yukarıdan aşağıya denenir, uyan ilk durum çalışır.
- `otherwise`, hiçbiri uymazsa çalışır.
- Metinler doğrudan yazılır, `strcmp` gerekmez.

Aynı işi yapan değerleri süslü parantezle toplarsın:

```matlab
ay = 2;
switch ay
    case {12, 1, 2}
        disp('kis')
    case {6, 7, 8}
        disp('yaz')
    otherwise
        disp('ara mevsim')
end
```

```cikti
kis
```

`switch` yalnızca eşitliğe bakar. Aralıklar için `if` ve `elseif` kullanılır.

# İç içe koşullar
> İç içe koşul

Bir koşulun içinde başka bir koşul olabilir. Her birinin kendi `end` satırı vardır:

```matlab
bakiye = 50;
kart = 1;
if kart == 1
    if bakiye >= 30
        disp('gecis tamam')
    else
        disp('bakiye yetersiz')
    end
else
    disp('kart yok')
end
```

```cikti
gecis tamam
```

`else`, kendisine en yakın kapanmamış `if`’e aittir. Girinti doğru olunca bunu görmek kolaydır.

Üç dört kat iç içe koşul okunmaz hale gelir. `&&` ile birleştirebiliyorsan ya da `elseif` ile düz bir liste yapabiliyorsan öyle yaz.

# Koşulda dizi kullanmak
> Koşulda dizi

`if` tek bir cevap bekler. Dizi verirsen hata çıkmaz, ama ancak bütün elemanlar doğruysa koşul doğru sayılır:

```matlab
v = [3 8 1];
if v > 2
    disp('hepsi buyuk')
else
    disp('en az biri buyuk degil')
end
```

```cikti
en az biri buyuk degil
```

Niyetini açık yazmak daha güvenli:

```matlab
v = [3 8 1];
if any(v > 2)
    disp('en az biri buyuk')
end
if all(v > 0)
    disp('hepsi arti')
end
```

```cikti
en az biri buyuk
hepsi arti
```

Dizinin elemanlarını tek tek değiştirmek istiyorsan `if` doğru araç değildir. Bunun için mantıksal indeks (`v(v < 0) = 0`) ya da döngü kullanılır.

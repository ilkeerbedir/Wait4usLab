# Her elemana aynı hesap
> Eleman hesabı

En kolay kalıp. Döngüde `y(k)` yalnızca `x(k)` ile hesaplanıyorsa `(k)` kısımlarını silip gerekli yerlere nokta koyarsın.

Döngüdeki satır `y(k) = 3 * x(k)^2 / (1 + x(k));` olsun.

Döngüsüz hali:

```matlab
x = [1 2 5];
y = 3 * x .^ 2 ./ (1 + x);
disp(y .* (1 + x))
```

```cikti
    3   12   75
```

Nokta nereye gelir? İki yanında da dizi olan `*`, `/` işaretlerine ve dizi üzerindeki `^` işaretine. Tek sayıyla çarpma ve toplama noktasız kalabilir.

`zeros` ile yer hazırlama satırı da gereksiz olur, sonuç zaten doğru boyutta oluşur.

# Biriktirmek yerine sum
> Toplama kalıbı

`s = s + ...` gördüğün döngü bir toplamdır. Toplanan şeyi dizi olarak yaz, sonra `sum` kullan:

```matlab
F = [10 20 5];
d = [2 1 4];
W = sum(F .* d);
disp(W)
```

```cikti
60
```

Aynı düşünce diğer biriktirmelerde de geçerli:

- `p = p * ...` için `prod`
- toplayıp eleman sayısına bölmek için `mean`
- "daha büyüğünü görünce değiştir" için `max`

## Seriler

1 + 1/2 + 1/4 + 1/8 toplamında terimin sıra numarasını bir vektör yap, terimleri hesapla, topla:

```matlab
k = 0:3;
terim = (1/2) .^ k;
disp(sum(terim) * 8)
```

```cikti
15
```

Toplam 15/8 olduğu için 8 katı 15 çıktı.

# Koşullu döngüler
> Koşullu kalıplar

Döngünün içinde `if` varsa mantıksal diziler devreye girer.

**Saymak:** `n = n + 1` yerine koşulun toplamı.

```matlab
v = [3 11 7 20];
disp(sum(v > 5))
```

```cikti
3
```

**Uyanları toplamak:** önce seç, sonra topla.

```matlab
v = [3 11 7 20];
disp(sum(v(v > 5)))
```

```cikti
38
```

**Değiştirmek:** koşulu eşittirin soluna yaz.

```matlab
v = [3 11 7 20];
v(v > 10) = 10;
disp(v)
```

```cikti
    3   10    7   10
```

**En büyüğü aramak:** `max`, `min` ve gerekirse `abs`.

`if` içindeki `&&` tek değerler içindir. Dizide aynı koşul `&` ile yazılır. Bunu unutmak vektörleştirirken en sık yapılan hatadır.

# Komşularla işlem
> Kaydırma

Döngüde `v(k+1)` ya da `v(k-1)` geçiyorsa, her biri kaymış bir dilime dönüşür:

- `v(k)`, k = 1 ... n-1 için `v(1:end-1)`
- `v(k+1)`, k = 1 ... n-1 için `v(2:end)`

```matlab
v = [2 6 7 1];
ort = (v(1:end-1) + v(2:end)) / 2;
disp(ort * 2)
```

```cikti
    8   13    8
```

Dilimlerin uzunluğu aynı olmalı. Kaç eleman beklediğini önce say: n elemanlı vektörde n - 1 komşu çift vardır.

Yalnızca farkı istiyorsan `diff(v)` yeter.

## Döngünün adımı dilime geçer

`for k = 2:2:numel(v)` döngüsü `v(2:2:end)` dilimidir. Dilim eşittirin iki yanında da kullanılabilir:

```matlab
v = 1:6;
v(2:2:end) = 10 * v(2:2:end);
disp(v)
```

```cikti
    1   20    3   40    5   60
```

# O ana kadarki toplam
> Birikimli kalıplar

Her turda hem biriktirip hem ara sonucu saklayan döngüler için `cumsum` ve `cumprod` var:

```matlab
gelir = [50 20 30 10];
disp(cumsum(gelir))
disp(cumprod([1 2 3 4]))
```

```cikti
    50    70   100   110
    1    2    6   24
```

`cumsum` sonucunun son elemanı `sum` ile aynıdır.

## Başlangıç değeri varsa

Bakiye 200’den başlıyorsa onu sonradan eklersin:

```matlab
hareket = [50 -30 10];
disp(200 + cumsum(hareket))
```

```cikti
   250   220   230
```

Çarpımda ise başlangıç dışarıda çarpan olur: `200 * cumprod(oran)`.

`diff` ile `cumsum` birbirinin tersi gibidir: biri türevin, öteki integralin sayısal karşılığı.

# İki döngüden tabloya
> Tablo kalıpları

İç içe iki döngü çoğu zaman bir satır ve bir sütun vektörünün bütün çiftlerini dolaşır. Birini sütuna çevirip boyut genişletmeyi kullanırsın:

```matlab
a = [1 2 3];
b = [10 20];
disp(a' + b)
disp(a' * b)
```

```cikti
   11   21
   12   22
   13   23
   10   20
   20   40
   30   60
```

## repmat ve reshape

`repmat(A, m, n)` diziyi m kez aşağı, n kez yana tekrarlar:

```matlab
disp(repmat([7 8], 2, 2))
```

```cikti
   7   8   7   8
   7   8   7   8
```

`reshape(v, m, n)` elemanları yeni bir boyuta dizer. Önce ilk sütunu, sonra ikinciyi doldurur:

```matlab
disp(reshape(1:6, 2, 3))
```

```cikti
   1   3   5
   2   4   6
```

Sütun sütun gittiği için sonuç [1 2 3; 4 5 6] değildir. Onu istersen `reshape(1:6, 3, 2)'` yazarsın.

# Döngü ne zaman kalmalı?
> Ne zaman döngü?

Her döngüden kurtulmaya çalışma. Şu durumlarda döngü doğru araçtır:

- Bir adımın sonucu sonrakine giriyorsa ve hazır bir fonksiyonu yoksa. Euler yöntemi, Newton yöntemi, x(k+1) = r·x(k)·(1 - x(k)) gibi diziler böyledir.
- Kaç adım gerektiği baştan belli değilse.
- Her adımda dosya okumak ya da grafik çizmek gibi farklı işler varsa.
- Vektörleştirilmiş hali kimsenin anlamayacağı kadar karışıksa.

```matlab
x = 1;
for k = 1:4
    x = x / 2 + 1 / x;
end
fprintf('%.4f\n', x)
```

```cikti
1.4142
```

Bu döngü karekök 2’ye yaklaşır. Her tur öncekinin sonucunu kullandığı için `sum` ya da `.*` ile yazılamaz.

Süreyi merak ediyorsan `tic` ve `toc` arasına yazıp ölçersin. Ölçmeden "bu yavaştır" deme, çoğu betikte fark hissedilmez.

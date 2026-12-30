# for döngüsü
> for

```matlab
for k = [3 1 8]
    disp(k * 10)
end
```

```cikti
30
10
80
```

Döngü değişkeni, yazdığın vektörün elemanlarını sırayla alır. En sık kullanılan hali `1:n` ile sıra numarası üretmektir:

```matlab
v = [5 2 9];
for k = 1:numel(v)
    fprintf('%d. eleman: %d\n', k, v(k))
end
```

```cikti
1. eleman: 5
2. eleman: 2
3. eleman: 9
```

## Biriktirme kalıbı

Toplam, çarpım ya da sayı bulurken aynı üç adım tekrar eder:

1. Döngüden **önce** başlangıç değeri ver (toplam için 0, çarpım için 1).
2. Döngünün **içinde** güncelle.
3. Sonucu döngüden **sonra** kullan.

```matlab
carpim = 1;
for k = 1:5
    carpim = carpim * k;
end
disp(carpim)
```

```cikti
120
```

Başlangıç satırını içeri koyarsan her turda sıfırlanır ve elinde yalnızca son tur kalır.

Bu 5 faktöriyeldir, hazır hali `factorial(5)`.

## Koşulla birlikte

Döngünün içine `if` yazıp yalnızca bazı elemanları işleyebilirsin:

```matlab
v = [5 -2 9 -7];
n = 0;
for k = 1:numel(v)
    if v(k) < 0
        n = n + 1;
    end
end
disp(n)
```

```cikti
2
```

# Diziyi döngüyle doldurmak
> Diziyi doldurmak

Her turda bir eleman hesaplayıp yerine koyarsın:

```matlab
n = 5;
y = zeros(1, n);
for k = 1:n
    y(k) = k * (k + 1) / 2;
end
disp(y)
```

```cikti
    1    3    6   10   15
```

## Neden önce zeros?

`y(k) = ...` olmayan bir sıraya yazınca dizi büyür. Büyütmek için MATLAB her turda yeni bir yer ayırıp eski elemanları kopyalar, büyük dizilerde bu çok yavaşlatır. `zeros(1, n)` yeri baştan ayırır. Sonucun satır mı sütun mu olacağını da sen belirlemiş olursun.

## Önceki elemana bağlı diziler

```matlab
bakiye = zeros(1, 4);
bakiye(1) = 100;
for k = 2:4
    bakiye(k) = bakiye(k-1) * 1.5;
end
fprintf('%.1f ', bakiye)
```

```cikti
100.0 150.0 225.0 337.5 
```

İlk eleman elle verildi, döngü 2’den başladı. 1’den başlasaydı `bakiye(0)` okunur ve hata çıkardı.

# while döngüsü
> while

Kaç tur gerektiğini bilmiyorsan koşulla dönersin:

```matlab
su = 50;
bardak = 0;
while su >= 8
    su = su - 8;
    bardak = bardak + 1;
end
disp(bardak)
disp(su)
```

```cikti
6
2
```

Koşul her turun **başında** sorulur. Başta yanlışsa döngüye hiç girilmez.

## Durma koşulunu tersine çevirmek

"Sıcaklık 60’ın altına inene kadar bekle" cümlesinde durma koşulu T < 60. `while` ise devam koşulu ister, yani tersini: `while T >= 60`.

## Bitmeyen döngü

İçeride koşulu etkileyen bir satır yoksa döngü hiç bitmez. MATLAB’da Ctrl + C ile durdurursun. Bu uygulamada süre sınırı dolunca kod durdurulur ve motor yeniden başlatılır.

Alışkanlık olarak bir üst sınır da koyabilirsin:

```matlab
x = 100;
tur = 0;
while x > 1 && tur < 50
    x = x / 3;
    tur = tur + 1;
end
disp(tur)
```

```cikti
5
```

# Döngüden çıkmak ve tur atlamak
> break ve continue

`break` döngüyü o anda bitirir:

```matlab
v = [4 7 12 5 20];
for k = 1:numel(v)
    if v(k) > 10
        break
    end
end
disp(k)
```

```cikti
3
```

Aranan bulununca gerisine bakmak gereksizdir. Döngüden çıkınca `k` son değerini korur.

`continue` yalnızca o turun geri kalanını atlar ve sonraki tura geçer:

```matlab
for k = 1:5
    if k == 3
        continue
    end
    fprintf('%d ', k)
end
```

```cikti
1 2 4 5 
```

## Bulunamazsa?

Arama yaparken "bulunamadı" durumunu baştan hazırla. Döngüden önce `yer = 0;` yazıp bulunca değiştirirsen sonunda `yer` 0 ise hiçbir şey bulunmamış demektir.

İç içe döngülerde `break` yalnızca en içteki döngüden çıkarır.

# İç içe döngüler
> İç içe döngü

Bir tablonun bütün hücrelerini dolaşmak için iki döngü kullanılır:

```matlab
for i = 1:2
    for j = 1:3
        fprintf('(%d,%d) ', i, j)
    end
    fprintf('\n')
end
```

```cikti
(1,1) (1,2) (1,3) 
(2,1) (2,2) (2,3) 
```

İçteki döngü, dıştakinin her turunda baştan sona döner. Toplam adım sayısı ikisinin çarpımıdır.

## Matris doldurmak

```matlab
A = zeros(2, 3);
for i = 1:2
    for j = 1:3
        A(i, j) = i^2 + j;
    end
end
disp(A)
```

```cikti
   2   3   4
   5   6   7
```

`i` satır, `j` sütun. İkisini ters yazarsan boyut büyür ve sonuç bozulur.

MATLAB’da `i` ve `j` aynı zamanda sanal birimdir. Döngüde kullanmak sorun değil, ama karmaşık sayılarla çalışacağın bir betikte `m`, `n`, `satir` gibi adlar seç.

İçteki döngünün sınırı dıştakine bağlı olabilir. `for j = i:n` yalnızca köşegeni ve üstünü dolaşır, her çifti bir kez karşılaştırmak için kullanılır.

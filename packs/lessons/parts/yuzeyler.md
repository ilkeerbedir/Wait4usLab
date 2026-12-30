# meshgrid: bütün noktaların listesi
> meshgrid

x için 3, y için 2 değer olsun. Toplam 6 nokta vardır. `meshgrid` bunların x koordinatlarını bir matrise, y koordinatlarını başka bir matrise koyar:

```matlab
[X, Y] = meshgrid([1 2 3], [10 20]);
disp(X)
disp(Y)
```

```cikti
   1   2   3
   1   2   3
   10   10   10
   20   20   20
```

Aynı yerdeki iki elemanı birlikte oku: X(1, 3) = 3 ve Y(1, 3) = 10, yani (3, 10) noktası.

- `X`’te her satır aynıdır, değerler sağa doğru değişir.
- `Y`’de her sütun aynıdır, değerler aşağı doğru değişir.
- Boyut: y’nin eleman sayısı x x’in eleman sayısı. Satırlar y, sütunlar x yönüdür.

## Kısa yazım

İki eksen aynıysa tek vektör yeter: `[X, Y] = meshgrid(-1:0.1:1);`

# Her noktada formülü hesaplamak
> Yüzey verisi

`X` ve `Y` aynı boyutta olduğu için formülü eleman eleman uygularsın:

```matlab
[X, Y] = meshgrid(0:3, 0:2);
Z = 2 * X + Y .^ 2;
disp(Z)
```

```cikti
    0    2    4    6
    1    3    5    7
    4    6    8   10
```

İlk satır y = 0 için, ikinci satır y = 1 için sonuçlardır.

## Noktalar burada daha da önemli

Izgara kareyse `X^2` hata vermez, matris kuvveti hesaplar ve bambaşka bir yüzey çıkar:

```matlab
[X, Y] = meshgrid(1:2);
disp(X .^ 2)
disp(X ^ 2)
```

```cikti
   1   4
   1   4
   3   6
   3   6
```

## Izgara kurmayı unutmak

`x` ve `y` vektörleriyle doğrudan hesaplarsan yalnızca karşılıklı elemanlar eşleşir. Uzunlukları aynıysa hata da çıkmaz, bir vektör elde edersin ve `surf` bunu çizemez.

```hatali
x = 0:4;
y = 0:4;
surf(x, y, x + y)
```

# surf ve mesh
> surf ve mesh

`surf` yüzeyi renkli parçalarla doldurur, `mesh` yalnızca ağ çizgilerini çizer:

```matlab
[X, Y] = meshgrid(-3:0.3:3);
Z = cos(X) .* cos(Y);
mesh(X, Y, Z)
xlabel('x')
ylabel('y')
zlabel('z')
title('Dalga')
```

Renk varsayılan olarak yüksekliği gösterir. `colorbar` renklerin hangi değere karşılık geldiğini yazar.

## Görünüşü iyileştirmek

- `shading interp` renk geçişini yumuşatır ve ağ çizgilerini siler.
- `view(45, 30)` bakış açısını seçer: önce yatay dönüş, sonra yükseklik açısı, derece olarak.
- `view(2)` tam yukarıdan bakar.

## Kaç nokta?

Adımı yarıya indirmek nokta sayısını dört katına çıkarır. Her eksende 30 ile 100 nokta çoğu yüzey için yeterlidir.

# Eş yükselti eğrileri
> contour

`contour` aynı yükseklikteki noktaları birleştirir. Haritalardaki eğrilerin aynısıdır:

```matlab
[X, Y] = meshgrid(-2:0.1:2);
Z = X .^ 2 + 3 * Y .^ 2;
contour(X, Y, Z, 8)
axis equal
```

Dördüncü değer eğri sayısıdır. Yazmazsan MATLAB kendisi seçer. Belli yükseklikler için vektör verirsin: `contour(X, Y, Z, [1 4 9])`.

## Nasıl okunur?

- Eğriler sıksa yüzey diktir, seyrekse yatıktır.
- İç içe kapanan eğrilerin ortasında bir tepe ya da çukur vardır.

Üç boyutlu grafikte arkada kalan kısımlar görünmez, değer okumak da zordur. Sayısal bilgi gerekiyorsa `contour` çoğu zaman `surf`’ten daha işe yarar. `contourf` araları renkle doldurur, `clabel` eğrilerin üstüne değerlerini yazar.

# Uzayda çizgi: plot3
> plot3

Üç koordinat da tek bir değişkene (çoğunlukla zamana) bağlıysa çizilecek şey yüzey değil eğridir. Izgara gerekmez:

```matlab
t = linspace(0, 10, 300);
plot3(t .* cos(2 * t), t .* sin(2 * t), t)
grid on
xlabel('x')
ylabel('y')
zlabel('t')
```

`plot3`, `plot` gibi kullanılır. Biçim metni, `LineWidth`, `hold on` aynen geçerlidir.

Nasıl ayırt edersin? Bir noktayı belirlemek için kaç sayı seçmen gerekiyor? Bir ise eğri, iki ise yüzey.

# Matrisi renk haritası olarak göstermek
> Renk haritası

Elinde yalnızca bir sayı tablosu varsa `imagesc` her elemanı renkli bir kare yapar:

```matlab
A = [1 2 3; 2 5 8; 3 8 20];
imagesc(A)
colorbar
```

En küçük değer renk ölçeğinin bir ucu, en büyük değer öteki ucudur.

## İlk satır üstte

`imagesc`, matrisi yazıldığı gibi gösterir: ilk satır en üstte. `surf` ve `contour` ise y eksenini yukarı doğru artırır. Aynı veriyi iki komutla çizince resim ters görünürse sebebi budur, `axis xy` yazınca düzelir.

`colormap(gray)` renk haritasını değiştirir. Isı haritaları, resimler ve büyük matrislere hızlı bakış için `imagesc` en pratik yoldur.

# Yüzeyden sayı okumak
> Yüzeyden bilgi

En yüksek noktayı bulmak için matrisi tek sütuna çevirirsin. `Z(:)` içindeki sıra numarası `X` ve `Y` için de geçerlidir:

```matlab
[X, Y] = meshgrid(0:4, 0:3);
Z = 20 - (X - 3) .^ 2 - (Y - 1) .^ 2;
[zt, k] = max(Z(:));
disp([X(k) Y(k) zt])
```

```cikti
    3    1   20
```

Tepe (3, 1) noktasında ve yüksekliği 20.

## Kesit almak

y sabitken aynı satırda, x sabitken aynı sütunda kalırsın:

```matlab
[X, Y] = meshgrid(0:4, 0:3);
Z = X + 10 * Y;
satir = find(Y(:, 1) == 2);
disp(Z(satir, :))
```

```cikti
   20   21   22   23   24
```

Kesiti `plot(X(1, :), Z(satir, :))` ile çizersin. Bir yüzeyi anlamanın en iyi yolu çoğu zaman birkaç kesitine bakmaktır.

Izgaranın adımı kabaysa bulduğun tepe de yaklaşıktır. Daha doğru bir yer için o noktanın çevresinde daha ince bir ızgara kurarsın.

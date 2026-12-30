# Karmaşık sayılarla işlem
> Karmaşık sayılar

```matlab
a = 2 + 3i;
b = 1 - 1i;
z = a * b;
disp(real(z))
disp(imag(z))
```

```cikti
5
1
```

(2 + 3i)(1 - i) = 2 - 2i + 3i - 3i² = 5 + i.

- `real(z)`, `imag(z)` gerçek ve sanal kısım
- `conj(z)` eşlenik, sanal kısmın işareti değişir
- `z * conj(z)` genliğin karesi, her zaman gerçek bir sayı

## i mi, 1i mi?

`i` ve `j` başlangıçta sanal birimdir, ama bir döngüde değişken olarak kullanılırlarsa bu anlamlarını kaybederler:

```matlab
i = 5;
disp(2 * i)
z = 2i;
disp(imag(z))
```

```cikti
10
2
```

Sayıya bitişik yazılan `2i` ve `1i` hiçbir zaman değişmez. Bir değişkenle çarparken `1i * x` yaz.

## Tek tırnağa dikkat

Karmaşık vektörlerde `z'` hem çevirir hem eşleniğini alır. Yalnızca çevirmek için `z.'` yazılır.

Eksi sayının karekökü de hata vermez: `sqrt(-9)` 3i’dir. `roots` karmaşık kökleri bu yüzden verebilir.

# Genlik ve açı
> Genlik ve açı

```matlab
z = -1 + 1i;
fprintf('genlik %.4f\n', abs(z))
fprintf('aci %.1f derece\n', angle(z) * 180 / pi)
```

```cikti
genlik 1.4142
aci 135.0 derece
```

`angle` açıyı radyan olarak, -pi ile pi arasında verir. Dereceye çevirmek için 180/pi ile çarparsın.

## Neden atan değil?

`atan(b / a)` yalnızca orana bakar. -1 + i ile 1 - i için oran aynıdır (-1), ama biri 135, öteki -45 derecededir. `angle` iki kısmın işaretine ayrı ayrı baktığı için bölgeyi doğru bulur:

```matlab
fprintf('%.0f %.0f\n', angle(-1 + 1i) * 180 / pi, angle(1 - 1i) * 180 / pi)
fprintf('%.0f\n', atan(1 / -1) * 180 / pi)
```

```cikti
135 -45
-45
```

`angle(z)` ile `atan2(imag(z), real(z))` aynı şeydir.

# Kutupsal gösterim
> Karteziyen ve kutupsal

Bir karmaşık sayı iki yolla yazılır: gerçek ve sanal kısım (a + ib) ya da genlik ve açı (r, θ). Aradaki köprü Euler bağıntısıdır:

r · e^(iθ) = r · cos θ + i · r · sin θ

```matlab
r = 10;
d = 30;
z = r * exp(1i * d * pi / 180);
fprintf('%.3f %.3f\n', real(z), imag(z))
```

```cikti
8.660 5.000
```

Açı `exp` içinde **radyan** olmalı.

## Hangisi ne zaman?

- Toplama ve çıkarma: a + ib biçimi kolaydır.
- Çarpma ve bölme: kutupsal biçim kolaydır. Genlikler çarpılır, açılar toplanır.

MATLAB ikisini de kendisi yapar, sen hangisini okumak istediğini seçersin.

## Düzlemde göstermek

```matlab
z = [2, 1 + 2i, -1 + 1i, -2i];
plot(real(z), imag(z), 'o')
grid on
axis equal
xlabel('Re')
ylabel('Im')
```

Yatay eksen gerçek, dikey eksen sanal kısım. `axis equal` olmazsa açılar yanlış görünür.

# Fazör: sinüsün kısa yazımı
> Fazör

v(t) = A · cos(ωt + φ) işaretinin fazörü V = A · e^(iφ). Frekans yazılmaz, bütün işaretlerde aynı kabul edilir.

Fazörden işarete dönmek için gerçek kısmı alırsın:

v(t) = gerçek kısım( V · e^(iωt) )

```matlab
V = 4 * exp(1i * pi / 3);
f = 50;
t = linspace(0, 0.04, 300);
v = real(V * exp(1i * 2 * pi * f * t));
plot(t, v)
xlabel('t (s)')
fprintf('v(0) = %.1f\n', v(1))
```

```cikti
v(0) = 2.0
```

t = 0’daki değer 4 · cos(60°) = 2.

## İki sinüsü toplamak

Trigonometri formülleri yerine karmaşık sayıları toplarsın:

```matlab
V = 6 * exp(1i * 0) + 8 * exp(1i * pi / 2);
fprintf('genlik %.1f, aci %.1f\n', abs(V), angle(V) * 180 / pi)
```

```cikti
genlik 10.0, aci 53.1
```

6 ile 8’in toplamı 14 değil 10 çıktı, çünkü tepeleri aynı ana denk gelmiyor.

**Şart:** frekanslar aynı olmalı. Farklı frekanslarda toplam tek bir sinüs değildir.

# Empedans
> Empedans

Fazörlerle bobin ve kondansatör de birer karmaşık direnç gibi davranır (ω = 2πf):

- Direnç: R
- Bobin: iωL
- Kondansatör: 1 / (iωC)

```matlab
f = 50;
w = 2 * pi * f;
R = 30;
L = 0.1;
Z = R + 1i * w * L;
fprintf('|Z| = %.1f ohm, aci %.1f\n', abs(Z), angle(Z) * 180 / pi)
```

```cikti
|Z| = 43.4 ohm, aci 46.3
```

Seri ve paralel bağlama kuralları dirençlerle aynıdır. Ohm yasası da: I = V / Z.

```matlab
V = 325;
Z = 30 + 31.4i;
I = V / Z;
fprintf('%.2f A, %.1f derece\n', abs(I), angle(I) * 180 / pi)
```

```cikti
7.48 A, -46.3 derece
```

Açı eksi: akım gerilimin gerisinde. Bobinli devrelerde böyle olur, kondansatörlülerde akım öne geçer.

## Sık yapılan hatalar

- ω yerine f yazmak. 2π unutulur.
- `1 / 1i * w * C` yazmak. Payda paranteze alınmalı: `1 / (1i * w * C)`.
- Genlikleri toplamak: |Z1 + Z2|, |Z1| + |Z2| değildir.

# Karmaşık güç
> Güç

Tepe değerli fazörlerle S = V · I* / 2, burada I* akımın eşleniğidir.

- Gerçek kısım P (watt): gerçekten harcanan güç
- Sanal kısım Q (var): kaynakla devre arasında gidip gelen güç
- |S| (VA): görünen güç
- P / |S|: güç çarpanı

```matlab
V = 325;
I = 8 - 6i;
S = V * conj(I) / 2;
fprintf('P = %.0f W, Q = %.0f var\n', real(S), imag(S))
fprintf('guc carpani %.2f\n', real(S) / abs(S))
```

```cikti
P = 1300 W, Q = 975 var
guc carpani 0.80
```

## Neden eşlenik?

Güç, gerilim ile akımın arasındaki açı farkına bağlıdır. Çarpma açıları toplar, eşlenik alınca akımın açısı çıkarılmış olur.

Etkin (RMS) değerlerle çalışıyorsan 2’ye bölme yoktur: S = V · I*. Hangi değerleri kullandığını baştan yaz.

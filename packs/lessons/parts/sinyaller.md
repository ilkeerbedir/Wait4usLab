# Örnekleme
> Örnekleme

İki örnek arasındaki süre 1 / fs saniyedir. Zaman ekseni:

```matlab
fs = 50;
N = 5;
t = (0:N-1) / fs;
fprintf('%.2f ', t)
```

```cikti
0.00 0.02 0.04 0.06 0.08 
```

İlk örnek 0’da olduğu için son örnek (N - 1) / fs’dedir.

## Yeterince sık mı?

Bir salınımı doğru kaydetmek için frekansının **iki katından** hızlı örneklemen gerekir (Nyquist koşulu): fs > 2 · fmax.

Yavaş örneklersen hızlı işaret, yavaş bir işaret gibi görünür. Buna örtüşme (aliasing) denir:

```matlab
fs = 100;
k = 0:20;
hizli = cos(2 * pi * 70 * k / fs);
yavas = cos(2 * pi * 30 * k / fs);
disp(max(abs(hizli - yavas)) < 1e-9)
```

```cikti
1
```

70 Hz ile 30 Hz’in örnekleri birebir aynı. Kayıttan sonra hangisi olduğunu anlamanın yolu yoktur. Bu yüzden ölçüm kartlarında örneklemeden önce yüksek frekansları kesen bir süzgeç bulunur.

fs / 2’den büyük bir f, fs - f’de görünür (f, fs’den küçükken).

# İşaret üretmek
> Sinyal üretmek

Sinüs: x = A · sin(2πft)

```matlab
fs = 1000;
t = (0:99) / fs;
x = 2 * sin(2 * pi * 50 * t);
fprintf('tepe %.1f, etkin %.3f\n', max(x), sqrt(mean(x .^ 2)))
```

```cikti
tepe 2.0, etkin 1.414
```

Frekans hertz ise 2π ile çarpmayı unutma. Etkin değer (RMS) sinüs için tepe / √2’dir, tam sayıda periyot aldığında doğru çıkar.

## Tekrarlayan şekiller

`mod(t, T)` her periyotta yeniden 0’dan başlayan bir zaman verir. Kare dalga, testere dişi gibi şekiller bununla yapılır:

```matlab
T = 0.5;
t = 0:0.05:0.95;
kare = 1 * (mod(t, T) < T / 2);
testere = mod(t, T) / T;
stairs(t, kare)
hold on
plot(t, testere)
hold off
```

## Sinüslerden kare dalga

Tekrarlayan her işaret sinüslerin toplamıdır. Kare dalga için (4/π) · (sin t + sin 3t / 3 + sin 5t / 5 + ...):

```matlab
t = linspace(0, 2 * pi, 200);
x = zeros(1, 200);
for n = 1:2:9
    x = x + 4 / pi * sin(n * t) / n;
end
plot(t, x)
```

Terim ekledikçe şekil kareye yaklaşır. Aşağıda yapacağın Fourier dönüşümü bunun tersini yapar: işaretten sinüslerin genliğini bulur.

# FFT: işaretin içindeki frekanslar
> FFT

`fft(x)`, N örnekten N karmaşık sayı üretir. Her sayı bir frekansın genliğini ve açısını taşır.

```matlab
fs = 100;
N = 100;
t = (0:N-1) / fs;
x = 1 + 3 * cos(2 * pi * 10 * t);
X = fft(x);
fprintf('%.1f %.1f\n', abs(X(1)) / N, 2 * abs(X(11)) / N)
```

```cikti
1.0 3.0
```

- X(1): 0 Hz. N’ye bölünce işaretin ortalaması, burada 1.
- X(11): 10 Hz. 2 / N ile çarpınca kosinüsün genliği, burada 3.

## Genlikleri doğru okumak

1. `abs(fft(x)) / N`: ham sonuç N ile büyür, o yüzden bölünür.
2. İlk N/2 + 1 eleman yeter: gerçek işaretlerde ikinci yarı ilkinin aynasıdır.
3. Attığın yarının payını eklemek için ortadakileri 2 ile çarp. İlk (0 Hz) ve son (fs/2) elemanın eşi yoktur, onlar çarpılmaz.

```matlab
N = 8;
x = 5 * sin(2 * pi * 2 * (0:N-1) / N);
g = abs(fft(x)) / N;
g = g(1:N/2+1);
g(2:end-1) = 2 * g(2:end-1);
fprintf('%.1f ', g)
```

```cikti
0.0 0.0 5.0 0.0 0.0 
```

`ifft(X)` geri dönüştür. Sonuçta yuvarlamadan kalan çok küçük sanal kısımlar olabilir, `real(ifft(X))` ile atarsın.

# Hangi sıra hangi frekans?
> Frekans ekseni

k. eleman (k - 1) · fs / N hertz demektir. Tek yanlı eksen:

```matlab
fs = 1000;
N = 10;
f = (0:N/2) * fs / N;
disp(f)
```

```cikti
     0   100   200   300   400   500
```

MATLAB 1’den saydığı, frekanslar 0’dan başladığı için hep bir eksiltmek gerekir. Bunu unutmak bütün sonuçları bir adım kaydırır.

## En güçlü frekansı bulmak

```matlab
fs = 500;
N = 500;
t = (0:N-1) / fs;
x = 2 + 0.5 * sin(2 * pi * 30 * t) + 1.5 * sin(2 * pi * 80 * t);
X = abs(fft(x));
X = X(1:N/2+1);
X(1) = 0;
[g, k] = max(X);
disp((k - 1) * fs / N)
```

```cikti
80
```

`X(1) = 0` ortalamayı devre dışı bırakır, yoksa en büyük değer çoğu zaman 0 Hz çıkar.

## Çözünürlük

Komşu iki nokta arasındaki fark fs / N = 1 / kayıt süresidir. 1 saniyelik kayıtta 1 Hz’den yakın iki frekansı ayıramazsın. Daha ince ayırmak için daha **uzun** kaydetmen gerekir, daha hızlı örneklemen değil.

Frekans tam bir noktaya denk gelmezse gücü komşu noktalara dağılır, buna sızıntı denir. Bu yüzden gerçek kayıtlarda tek bir çubuk yerine bir tepe görürsün.

# İstenmeyeni ayıklamak
> Süzgeçler

## Hareketli ortalama

Her noktayı son birkaç noktanın ortalamasıyla değiştirmek hızlı değişimleri bastırır:

```matlab
x = [2 2 8 2 2 2];
y = filter([1 1] / 2, 1, x);
disp(y)
```

```cikti
   1   2   5   5   2   2
```

`filter(b, a, x)` genel kalıptır:

a(1)·y(n) + a(2)·y(n-1) + ... = b(1)·x(n) + b(2)·x(n-1) + ...

- `b` girişin, `a` geçmiş çıkışların katsayıları.
- İlk değerlerde geçmiş 0 sayılır, o yüzden baştaki birkaç sonuç düşük çıkar.

Geçmiş çıkışı kullanan en basit süzgeç y(n) = a·x(n) + (1 - a)·y(n-1)’dir. y’li terimleri sola alınca katsayılar `[1, -(1 - a)]` olur:

```matlab
a = 0.5;
disp(filter(a, [1, -(1 - a)], [8 8 8]))
```

```cikti
   4   6   7
```

## Frekansta silmek

Tek bir frekansı atmak için FFT’de o elemanı ve aynadaki eşini 0 yapıp geri dönersin:

```matlab
fs = 100;
N = 100;
t = (0:N-1) / fs;
temiz = sin(2 * pi * 3 * t);
x = temiz + 0.4 * sin(2 * pi * 25 * t);
X = fft(x);
k = 25 * N / fs;
X(k + 1) = 0;
X(N - k + 1) = 0;
y = real(ifft(X));
disp(max(abs(y - temiz)) < 1e-9)
```

```cikti
1
```

Kayıt bittikten sonra uygulanabilir. Canlı çalışan sistemlerde `filter` gibi yalnızca geçmişi kullanan süzgeçler gerekir.

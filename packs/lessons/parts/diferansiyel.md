# Euler yöntemi
> Euler yöntemi

Şu anki değeri ve eğimi biliyorsun. Küçük bir h süresi boyunca eğim değişmemiş gibi ilerle:

y(yeni) = y + h · f(t, y)

y’ = -y, y(0) = 1, h = 0.5:

```matlab
h = 0.5;
t = 0:h:2;
y = zeros(1, numel(t));
y(1) = 1;
for k = 1:numel(t) - 1
    y(k+1) = y(k) + h * (-y(k));
end
fprintf('%.4f ', y)
```

```cikti
1.0000 0.5000 0.2500 0.1250 0.0625 
```

Her adımda y’nin yarısı kaldı. Gerçek çözüm e^(-t), t = 2’de 0.1353. Euler 0.0625 buldu, çünkü adım büyük.

## Aklında tut

- N adım, N + 1 nokta.
- Döngü `numel(t) - 1` kez döner.
- Her adım öncekini kullandığı için vektörleştirilemez.

Euler gerçek işlerde pek kullanılmaz, ama bütün yöntemlerin temelinde aynı fikir vardır.

# ode45 kullanmak
> ode45

`ode45` her adımda eğimi birkaç noktada hesaplar ve hatayı tahmin ederek adımı kendisi ayarlar. Çözüm hızlı değişiyorsa adımları küçültür, yavaşsa büyütür.

RC devresi: v’ = (E - v) / (R·C), v(0) = 0

```matlab
E = 10;
R = 1000;
C = 1e-4;
f = @(t, v) (E - v) / (R * C);
[t, v] = ode45(f, [0 0.5], 0);
fprintf('son gerilim %.3f V\n', v(end))
plot(t, v)
xlabel('t (s)')
ylabel('v (V)')
```

```cikti
son gerilim 9.933 V
```

## Girdi sırası

Fonksiyon `@(t, v)` olmalı. Denklemde t geçmese bile ilk girdi t’dir. Ters yazarsan hata çıkmaz, başka bir denklem çözülür.

## Belli anlarda sonuç istemek

İki elemanlı aralıkta anları `ode45` seçer. Üç ya da daha çok an verirsen sonuç tam o anlarda döner:

```matlab
[t, y] = ode45(@(t, y) 2 * t, [0 1 2 3], 5);
fprintf('%.2f\n', y)
```

```cikti
5.00
6.00
9.00
14.00
```

y’ = 2t, y(0) = 5 için çözüm t² + 5.

# Doğruluk ve adım
> Doğruluk

Euler’de hata adımla orantılıdır. Adımı yarıya indirirsen hata da yaklaşık yarıya iner:

```matlab
for n = [10 20 40]
    h = 1 / n;
    y = 1;
    for k = 1:n
        y = y - h * y;
    end
    fprintf('h = %.3f, hata %.4f\n', h, exp(-1) - y)
end
```

```cikti
h = 0.100, hata 0.0192
h = 0.050, hata 0.0094
h = 0.025, hata 0.0046
```

## Çok büyük adım

Hızlı sönen denklemlerde adım büyükse çözüm yanlış olmakla kalmaz, patlar. y’ = -a·y için Euler her adımda (1 - a·h) ile çarpar. Bu sayının büyüklüğü 1’i geçerse değerler işaret değiştirerek büyür. h < 2/a olmalı.

## ode45’in ayarları

Varsayılan bağıl hata payı 10⁻³’tür, yani sonuç yaklaşık üç basamak doğrudur. Daha fazlası için:

```matlab
ayar = odeset('RelTol', 1e-8, 'AbsTol', 1e-10);
[t, y] = ode45(@(t, y) -y, [0 1], 1, ayar);
disp(abs(y(end) - exp(-1)) < 1e-7)
```

```cikti
1
```

`odeset` ayarları bir araya toplar, dördüncü girdi olarak verilir.

Çözüm çok yavaşlıyorsa denklem "katı" (stiff) olabilir: içinde hem çok hızlı hem çok yavaş değişen parçalar vardır. Böyle denklemler için `ode15s` kullanılır.

# İkinci mertebe ve sistemler
> İkinci mertebe

`ode45` yalnızca birinci mertebeden denklem çözer. x’’ geçen bir denklemi iki bilinmeyene ayırırsın:

u(1) = x (konum), u(2) = x’ (hız)

Yay-kütle: x’’ = -4x

- u(1)’ = u(2)
- u(2)’ = -4 · u(1)

```matlab
f = @(t, u) [u(2); -4 * u(1)];
[t, u] = ode45(f, [0 pi], [1; 0]);
fprintf('konum %.2f, hiz %.2f\n', u(end, 1), abs(u(end, 2)))
```

```cikti
konum 1.00, hiz 0.00
```

- `[u(2); ...]` **sütun** vektörü olmalı, araya noktalı virgül konur.
- Başlangıç değerleri iki tane: konum ve hız.
- `u` matrisinde satırlar anlar, sütunlar bilinmeyenlerdir. Konum `u(:, 1)`.

## Tarif

1. En yüksek türevi yalnız bırak: x’’ = ...
2. İlk satıra `u(2)` yaz.
3. İkinci satıra bulduğun ifadeyi, x yerine u(1), x’ yerine u(2) koyarak yaz.

Sönümlü yay x’’ + 0.6x’ + 9x = 0 için `[u(2); -9*u(1) - 0.6*u(2)]`.

Birbirine bağlı iki büyüklük (iki depo, av ve avcı) de aynı biçimde yazılır: her büyüklük bir satır.

# Çözümü kullanmak
> Çözümü kullanmak

`ode45` sana iki vektör verir, bundan sonrası bildiğin işlemler.

**Çizmek:** `plot(t, y)`

**En büyük değer ve anı:**

```matlab
f = @(t, u) [u(2); -9.81];
[t, u] = ode45(f, linspace(0, 2, 201), [1; 9.81]);
[enb, k] = max(u(:, 1));
fprintf('en yuksek %.2f m, t = %.2f s\n', enb, t(k))
```

```cikti
en yuksek 5.91 m, t = 1.00 s
```

1 m yükseklikten 9.81 m/s hızla yukarı atılan top 1. saniyede tepeye çıkar.

**Bir eşiğe ne zaman ulaştığı:**

```matlab
[t, v] = ode45(@(t, v) 5 - v, linspace(0, 5, 501), 0);
k = find(v > 4, 1);
fprintf('t = %.2f s\n', t(k))
```

```cikti
t = 1.61 s
```

Anları sık verirsen bulunan an da o kadar doğru olur.

## Sınamak

- Elle çözümü bilinen basit bir halini çöz ve karşılaştır.
- Korunan bir büyüklük varsa (enerji, toplam kütle) başta ve sonda aynı mı bak.
- Uzun sürede ne olması gerektiğini düşün: kondansatör E’ye, düşen cisim limit hızına yaklaşmalı.

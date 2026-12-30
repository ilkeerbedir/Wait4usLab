Diferansiyel denklem, bir büyüklüğün kendisini değil değişim hızını verir: "soğuma hızı, odayla arasındaki farkla orantılı". Başlangıç değerini bilirsen bütün geleceği adım adım hesaplayabilirsin.

y’ = f(t, y), y(0) = y0

MATLAB’da çözmek için `ode45` kullanılır:

```matlab
f = @(t, y) -0.5 * y;
[t, y] = ode45(f, [0 4], 10);
fprintf('t = %.1f, y = %.3f\n', t(end), y(end))
```

```cikti
t = 4.0, y = 1.353
```

- `f`: sağ taraf, **her zaman** önce t sonra y alan bir fonksiyon
- `[0 4]`: başlangıç ve bitiş anı
- `10`: başlangıç değeri

`t` anların, `y` o anlardaki değerlerin sütun vektörüdür.

## Bu konuda

Önce en basit yöntemi, Euler’i kendin yazacaksın. Böylece "adım adım ilerlemek" somutlaşacak. Sonra `ode45` ile gerçek problemlere geçeceksin: dolan kondansatör, düşen cisim, yay.

Sonuçlar yaklaşıktır. Bu konudaki sorular bu yüzden daha geniş bir hata payıyla (çoğunda binde bir) kontrol edilir.

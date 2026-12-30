Ses, titreşim, kalp atışı, şebeke gerilimi: hepsi zamana göre değişen işaretlerdir (sinyal). Bilgisayar onları sürekli olarak değil, eşit aralıklarla alınmış sayılar olarak görür.

```matlab
fs = 200;
N = 200;
t = (0:N-1) / fs;
x = sin(2 * pi * 5 * t) + 0.3 * sin(2 * pi * 40 * t);
plot(t, x)
xlabel('t (s)')
```

- `fs`: örnekleme hızı, saniyede kaç ölçüm
- `N`: ölçüm sayısı
- `t`: ölçüm anları, 0’dan başlar

## İki bakış açısı

Zaman grafiği işaretin nasıl değiştiğini gösterir. Frekans grafiği ise içinde hangi salınımların ne kadar bulunduğunu. İkisi aynı bilginin iki yüzüdür ve aralarında Fourier dönüşümüyle (`fft`) gidip gelirsin.

Yukarıdaki işarette 5 Hz ile 40 Hz iç içe. Zaman grafiğinden okumak zor, frekans grafiğinde ise iki ayrı çubuk olarak görünürler. Bu konunun sonunda bir kaydın hangi frekanslardan oluştuğunu bulup istemediğini silebileceksin.

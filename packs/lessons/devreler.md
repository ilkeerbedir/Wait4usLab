Devre çözmek iki yasaya dayanır:

- Akım yasası: bir düğüme giren akımlar, çıkanlara eşittir.
- Gerilim yasası: kapalı bir çevrede gerilimlerin toplamı sıfırdır.

Elle çözerken zor olan, denklemleri kurduktan sonraki cebirdir. MATLAB o kısmı üstlenir, sana denklemleri doğru yazmak kalır.

İki dirençten geçen 12 V kaynak ve ortasından çekilen çıkış:

```matlab
E = 12;
R1 = 2000;
R2 = 1000;
I = E / (R1 + R2);
V2 = I * R2;
fprintf('%.1f mA, %.1f V\n', I * 1000, V2)
```

```cikti
4.0 mA, 4.0 V
```

## Birimlere dikkat

Hesaplarda hep temel birimleri kullan: volt, amper, ohm, farad, henry, saniye. Milivolt ya da kiloohm yalnızca yazdırırken ortaya çıksın. Büyük ve küçük sayıları `4.7e3`, `100e-9` gibi yazmak sıfır saymaktan güvenlidir.

## Bu konuda

Düğüm ve çevre yöntemleriyle matris kurmayı, eşdeğer devreleri, kondansatörün dolmasını ve frekans yanıtını göreceksin. Lineer sistemler, karmaşık sayılar ve grafik konularında öğrendiklerin burada bir araya geliyor.

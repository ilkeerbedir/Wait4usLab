Çoğu zaman tek bir eğri yetmez. Ölçümü modelle, girişi çıkışla, bir ayarı başka bir ayarla karşılaştırmak istersin. Bunun üç yolu var:

- Aynı eksende birden çok eğri: `hold on` ya da tek `plot` içinde birkaç veri
- Aynı pencerede ayrı alanlar: `subplot`
- Ayrı pencereler: `figure`

```matlab
t = linspace(0, 2, 100);
plot(t, sin(2 * pi * t), 'b')
hold on
plot(t, 0.5 * sin(2 * pi * t - 1), 'r--')
hold off
legend('giris', 'cikis')
xlabel('t (s)')
```

## Hangisini seçmeli?

Büyüklükler aynı birimdeyse ve karşılaştırılacaksa aynı eksen en iyisidir. Birimleri farklıysa (gerilim ve akım) alt alta iki alan daha okunaklıdır, zaman eksenleri hizalı kalır. Bir eksende beşten fazla eğri varsa grafik okunmaz hale gelir, böl ya da azalt.

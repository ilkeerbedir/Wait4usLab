MATLAB’da grafik, noktaları birleştirmekten ibarettir. İki vektör verirsin, biri yatay biri dikey değerler, MATLAB noktaları çizgiyle birleştirir.

```matlab
x = linspace(0, 10, 200);
y = x .* sin(x);
plot(x, y)
title('Ilk grafik')
xlabel('x')
ylabel('y')
grid on
```

Bu betiği çalıştırınca aşağıdaki Grafik sekmesinde çizimi görürsün. MATLAB’ın kendisinde ayrı bir pencere açılır.

## Üç adım

1. x noktalarını üret: `linspace` ya da `a:h:b`
2. O noktalarda y değerlerini hesapla: noktalı işaretlerle
3. Çiz ve etiketle: `plot`, `title`, `xlabel`, `ylabel`

## Etiketsiz grafik eksiktir

Eksenlerin ne olduğu ve birimi yazmayan bir grafik, çizen dışında kimseye bir şey anlatmaz. Raporlarda ilk bakılan şey budur: `t (s)`, `V (V)` gibi.

## Bu uygulamada grafik soruları

Kontrol, resme değil grafiğin içindeki verilere bakar: çizgilerin x ve y değerleri, istenen başlık, eksen adları, çizgi stili. Renk ya da kalınlık yalnızca soruda isteniyorsa önemlidir. Nokta sayısı ve aralığı ise soruda yazıldığı gibi olmalı.

İki değişkene bağlı bir büyüklük, z = f(x, y), bir yüzeydir. Bir plakanın her noktasındaki sıcaklık, bir arazinin yüksekliği ya da iki direncin değerine göre değişen güç böyledir.

Çizmek için her (x, y) çiftinde z değerini bilmek gerekir. Bu çiftleri `meshgrid` üretir:

```matlab
[X, Y] = meshgrid(-2:0.2:2, -2:0.2:2);
Z = X .* exp(-X .^ 2 - Y .^ 2);
surf(X, Y, Z)
xlabel('x')
ylabel('y')
zlabel('z')
```

## Üç adım

1. Izgara: `meshgrid`
2. Yükseklik: noktalı işaretlerle formül
3. Çizim: `surf`, `mesh`, `contour` ya da `imagesc`

Neredeyse bütün yüzey soruları bu üç satırdan oluşur. En çok zorlanan yer ızgaradır, o yüzden önce küçük bir örnekle `X` ve `Y` matrislerine bak.

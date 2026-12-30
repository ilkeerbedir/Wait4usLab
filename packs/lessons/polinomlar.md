MATLAB polinomu katsayılarının vektörüyle tutar. En büyük kuvvetin katsayısı başta, sabit terim sondadır:

3x² - 2x + 5 için `[3 -2 5]`

```matlab
p = [3 -2 5];
disp(polyval(p, 2))
disp(polyder(p))
```

```cikti
13
   6  -2
```

`polyval` değeri, `polyder` türevi verir. Kökler için `roots`, ölçümlere polinom uydurmak için `polyfit` var.

## Eğri uydurma

Ölçümler hiçbir zaman tam bir doğru üzerinde olmaz. Eğri uydurma (curve fitting), noktalara en yakın geçen eğrinin katsayılarını bulmaktır:

```matlab
x = [1 2 3 4 5];
y = [2.2 4.1 5.8 8.1 9.9];
p = polyfit(x, y, 1);
fprintf('egim %.2f, sabit %.2f\n', p)
```

```cikti
egim 1.94, sabit 0.20
```

Bu iki sayı sana bütün tabloyu özetler ve ölçmediğin ara noktalar için tahmin yapmanı sağlar.

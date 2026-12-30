f(x) = 0 denklemini sağlayan x değerine kök denir. x² - 5x + 6 = 0 elle çözülür. cos(x) = x ya da bir diyotun gerilim denklemi ise elle çözülemez, bilgisayar yaklaşarak bulur.

```matlab
f = @(x) cos(x) - x;
x = fzero(f, 0.5);
fprintf('x = %.6f\n', x)
```

```cikti
x = 0.739085
```

## Üç adım

1. Denklemi f(x) = 0 biçimine getir: her şeyi bir tarafa topla.
2. Kökün kabaca nerede olduğunu bul: grafiğini çiz ya da işaret değişimine bak.
3. `fzero` ile daralt.

İkinci adımı atlamak en sık yapılan hatadır. Bir denklemin birden çok kökü olabilir ve `fzero` yalnızca birini verir. Önce çiz, sonra ara.

Bu konuda ikiye bölme ve Newton yöntemlerini kendin de yazacaksın. Hazır fonksiyon varken yazmanın sebebi, sonuç beklediğin gibi çıkmayınca ne olduğunu anlayabilmek.

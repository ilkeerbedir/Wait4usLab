Fonksiyon (function), adı olan ve başka yerlerden çağrılabilen bir kod parçasıdır. `sqrt` ve `mean` gibi hazır fonksiyonları kullanıyordun, şimdi kendininkileri yazacaksın.

Bir fonksiyon ayrı bir dosyaya yazılır. `karealan.m` dosyasının içi şöyle görünür:

```matlab
function A = karealan(k)
    A = k^2;
end
```

İlk satırda üç şey var:

- `A`: sonuç. Fonksiyon bitince bu değişkenin değeri geri verilir.
- `karealan`: fonksiyonun adı. Dosyanın adı da bu olmalı.
- `k`: girdi. Çağıran ne yazarsa `k` o değeri alır.

Betikten hazır fonksiyonlar gibi çağrılır:

```matlab
s = karealan(5);
disp(s)
```

```cikti
25
```

## Neden fonksiyon?

- Aynı hesabı birkaç yerde kopyalamak yerine bir kez yazarsın.
- Hata çıkınca tek bir yeri düzeltirsin.
- Uzun bir betiği adlandırılmış parçalara bölmek okumayı kolaylaştırır.

## Bu uygulamada

Fonksiyon sorularında düzenleyicideki dosyanın adı fonksiyonun adıyla aynıdır. Testler senin fonksiyonunu farklı değerlerle çağırır ve verdiği sonuca bakar. **Çalıştır** ilk örnek çağrıyı dener. İçeride `disp` ile yazdırmak sonucu geri vermek değildir, sonuç değişkenine değer koymalısın.

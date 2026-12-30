Şimdiye kadar yazdığın betiklerin bütün satırları çalıştı. Koşullar (conditional statements) ile bazı satırların yalnızca belli durumlarda çalışmasını sağlarsın.

```matlab
sicaklik = 85;
if sicaklik > 80
    disp('fan acik')
else
    disp('fan kapali')
end
```

```cikti
fan acik
```

`if` satırındaki koşul doğruysa ilk kısım, yanlışsa `else` kısmı çalışır. Yapı her zaman `end` ile kapanır.

## C biliyorsan

- Koşulun çevresine parantez gerekmez.
- Süslü parantez yoktur, bloğu `end` kapatır.
- "Eşit değil" `!=` değil `~=` ile yazılır.
- `switch` içinde `break` yazılmaz.

## İçeriden yazmak

İçerideki satırları dört boşluk içeri almak MATLAB için zorunlu değil, ama hangi satırın hangi koşula bağlı olduğunu göstermenin tek yolu. Bu uygulamadaki düzenleyici girintiyi senin için yapar.

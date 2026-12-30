Betik (script), alt alta yazılmış MATLAB satırlarından oluşan ve adı `.m` ile biten bir dosyadır. Sağdaki `main.m` de bir betiktir. Çalıştırınca satırlar yukarıdan aşağıya bir kez çalışır.

```matlab
% bir kürenin hacmi
r = 3;
hacim = 4 / 3 * pi * r^3;
fprintf('Hacim: %.1f\n', hacim)
```

```cikti
Hacim: 113.1
```

İyi bir betiğin düzeni çoğu zaman aynıdır: önce değerler, sonra hesap, en son çıktı.

## Ekrana yazmanın üç yolu

- Satır sonundaki `;` işaretini koymamak. Hızlı bakmak için.
- `disp(x)`. Yalnızca değeri yazar.
- `fprintf`. Metin ile sayıları istediğin biçimde birleştirir. Rapor yazarken bunu kullanırsın.

## Ekrandaki sayı ile bellekteki sayı

Ekranda `0.3333` görmen değerin dört basamaklı olduğu anlamına gelmez. MATLAB yaklaşık 16 basamak saklar, ekrana kısa halini yazar. Bu yüzden ekrandan okuduğun sayıyı koda elle yazma, değişkenin kendisini kullan.

## Hata çıkınca

Kırmızı yazı kötü bir şey değildir, sana iki şey söyler: hangi satır ve ne oldu. Bu uygulama kısa bir Türkçe açıklama ile motorun kendi iletisini birlikte gösterir. Özgün iletiyi de okumaya çalış, MATLAB’ı tek başına kullanırken yalnızca o olacak.

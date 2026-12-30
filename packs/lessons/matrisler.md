Matris, satırları ve sütunları olan bir sayı tablosudur. MATLAB adını da buradan alır: Matrix Laboratory. Vektörler aslında tek satırlı ya da tek sütunlu matrislerdir.

```matlab
A = [1 2 3; 4 5 6];
disp(A)
disp(size(A))
```

```cikti
   1   2   3
   4   5   6
   2   3
```

Boşluk yeni sütuna, noktalı virgül yeni satıra geçirir. `size` önce satır, sonra sütun sayısını verir: bu matris 2x3’tür.

## Sıra hep aynı: satır, sütun

Boyut söylerken de eleman seçerken de önce satır gelir. `A(2, 3)`, ikinci satırın üçüncü sütunudur:

```matlab
A = [1 2 3; 4 5 6];
disp(A(2, 3))
```

```cikti
6
```

## Nerede karşına çıkar?

- Denklem sistemlerinde: katsayılar bir matristir.
- Ölçüm tablolarında: her satır bir an, her sütun bir sensör.
- Resimlerde: her eleman bir pikselin parlaklığıdır.

Vektörlerde öğrendiklerin burada da geçerli. Fark, tek sıra yerine iki sıra numarası olması ve `sum`, `mean`, `max` gibi fonksiyonların hangi yönde çalıştığına dikkat etmen gerekmesi.

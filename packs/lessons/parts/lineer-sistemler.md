# Denklemleri matrise dökmek
> Matrise dökmek

Önce bilinmeyenlere bir sıra ver ve hiç değiştirme. Sonra her denklemi bir satıra yaz.

a + 2b = 8, 3b - c = 5, a + c = 3 için sıra a, b, c olsun:

```matlab
A = [1 2 0
     0 3 -1
     1 0 1];
b = [8; 5; 3];
x = A \ b;
disp(A * x)
```

```cikti
   8
   5
   3
```

## Dikkat edilecekler

- Denklemde olmayan bilinmeyenin yerine **0** yaz.
- Terimleri aynı sıraya getir. "y + x = 4" satırında ilk sütun yine x’tir.
- İşaret katsayıya aittir: "3b - c" için `3 -1`. `[3 - 1]` yazarsan MATLAB çıkarma yapar ve bir sütun kaybolur.
- Sabitleri sağ tarafa geçir.

Sağ taraf satır yazılırsa boyut hatası çıkar:

```hatali
A = [2 1; 1 -3];
b = [7 -7];
x = A \ b;
```

# A \ b nasıl çalışır?
> A \ b

Sayılarda 6x = 12 için x = 12 / 6 yazarsın. Matrislerde bölmenin yönü önemlidir: A·x = b ise A’yı soldan yok etmek gerekir, o yüzden `A \ b`.

Matematikte x = A⁻¹b diye yazılır:

```matlab
A = [4 1; 2 3];
b = [9; 7];
x1 = A \ b;
x2 = inv(A) * b;
disp(norm(x1 - x2) < 1e-12)
```

```cikti
1
```

İkisi aynı sonuca varır ama `\` tercih edilir. Tersi hesaplamak daha çok işlem ister ve yuvarlama hatası birikir. `inv` yalnızca tersin kendisi gerekiyorsa kullanılır.

## Birden çok sağ taraf

Matris aynı, sağ taraflar farklıysa hepsini sütun sütun bir matriste toplarsın:

```matlab
A = [2 0; 0 5];
B = [2 4 6; 5 10 15];
disp(A \ B)
```

```cikti
   1   2   3
   1   2   3
```

Her sütun, `B`’nin o sütunu için çözümdür.

`\` arka planda matrise bakar ve uygun yöntemi seçer: üçgen matriste yerine koyma, genel durumda LU ayrıştırması, kare olmayanda en küçük kareler.

# Çözüm var mı, tek mi?
> Determinant ve rank

İki doğru ya bir noktada kesişir, ya paraleldir, ya da aynı doğrudur. Matriste bunun karşılığı determinant ve ranktır.

```matlab
A = [1 2; 3 4];
B = [1 2; 2 4];
disp(det(B))
disp(rank(A))
disp(rank(B))
```

```cikti
0
2
1
```

`B`’nin ikinci satırı ilkinin iki katı. İki denklem aynı şeyi söylediği için bilgi eksiktir. Determinant 0, rank 1.

- det(A) sıfırdan farklı: tek çözüm var.
- det(A) = 0 (tekil matris): ya hiç çözüm yok ya da sonsuz çözüm var.

## det yerine rank

Yuvarlama yüzünden determinant tam 0 yerine 10⁻¹⁶ gibi çıkabilir. Karar verirken `rank(A) == size(A, 1)` daha güvenlidir, küçük bir hata payı bırakır.

Tekil bir matriste `A \ b` hata vermez, **uyarı** verir ve `Inf`, `NaN` ya da çok büyük sayılar üretebilir. "Matrix is singular" uyarısını görürsen sonucu kullanma, denklemlerini gözden geçir.

`inv(A) * A` birim matris verir. Tekil matrisin tersi yoktur.

# Çözümü doğrulamak
> Doğrulama

`A * x - b` farkına artık (residual) denir ve sıfıra çok yakın olmalıdır. Uzunluğu tek bir sayı verir:

```matlab
A = [3 1; 1 2];
b = [5; 5];
x = A \ b;
disp(norm(A * x - b) < 1e-10)
```

```cikti
1
```

`norm(v)` vektörün uzunluğudur: karelerin toplamının karekökü.

## Kötü koşullu sistemler

Doğrular neredeyse paralelse kesişme noktası çok hassastır. `b`’deki ufacık bir ölçüm hatası çözümü bambaşka bir yere taşır.

`cond(A)` bu hassasiyeti ölçer. 1’e yakınsa sorun yok. 10⁶ ise verideki hata en kötü durumda bir milyon kat büyüyebilir. Bilgisayarda yaklaşık 16 basamak olduğundan 10¹⁶ dolayındaki bir koşul sayısı, sonucun hiçbir basamağına güvenilemeyeceği anlamına gelir.

```matlab
disp(cond([1 0; 0 1]))
disp(cond([1 1; 1 1.0001]) > 10000)
```

```cikti
1
1
```

# Sözlü problemden denkleme
> Problemi kurmak

Adımlar:

1. Bilinmeyenleri adlandır ve sırala.
2. Her bilgi cümlesini bir denkleme çevir.
3. Denklem sayısı bilinmeyen sayısına eşit mi, bak.
4. Matrise dök, çöz, yerine koyup kontrol et.

Örnek: 20 soruluk sınavda doğru 5 puan getiriyor, yanlış 2 puan götürüyor. Bütün soruları cevaplayan biri 65 puan almış.

- d + y = 20
- 5d - 2y = 65

```matlab
A = [1 1; 5 -2];
b = [20; 65];
s = A \ b;
fprintf('%.0f dogru, %.0f yanlis\n', s)
```

```cikti
15 dogru, 5 yanlis
```

## Düzenli matrisler

Büyük sistemlerde matris çoğu zaman bir desene sahiptir. `eye`, `ones` ve `diag` ile kurulur. `diag(v, 1)` vektörü köşegenin bir üstüne, `diag(v, -1)` bir altına koyar:

```matlab
n = 4;
A = 3 * eye(n) + diag(ones(n-1, 1), 1);
disp(A)
```

```cikti
   3   1   0   0
   0   3   1   0
   0   0   3   1
   0   0   0   3
```

Üst köşegende n - 1 eleman olduğuna dikkat et.

# Denklem sayısı fazlaysa
> En küçük kareler

Ölçümlerde denklem sayısı çoğu zaman bilinmeyenden fazladır ve ölçüm hataları yüzünden hepsi aynı anda sağlanamaz. `\` bu durumda hatanın karelerinin toplamını en küçük yapan çözümü verir.

y = m·x + n doğrusu için her ölçüm bir denklemdir: x·m + 1·n = y

```matlab
x = [1; 2; 3; 4];
y = [3.1; 4.9; 7.2; 8.8];
A = [x ones(4, 1)];
s = A \ y;
fprintf('m = %.2f, n = %.2f\n', s)
```

```cikti
m = 1.94, n = 1.15
```

İlk sütun x’ler, ikinci sütun sabit terimin katsayısı olan birler. İkinci sütunu unutursan doğru başlangıç noktasından geçmeye zorlanır.

Bu yöntemle yalnızca doğru değil, katsayılarına göre lineer olan her model uydurulur: y = a·x² + b·sin(x) için `[x.^2 sin(x)]`. Polinomlar için hazır hali bir sonraki konuda: `polyfit`.

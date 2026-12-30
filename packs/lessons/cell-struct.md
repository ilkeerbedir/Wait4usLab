Matrislerin bir sınırı var: bütün elemanlar aynı türde ve her biri tek bir değer olmalı. Gerçek veriler çoğu zaman böyle değildir. Bir sensörün adı metin, ölçümleri vektör, birimi yine metindir. MATLAB’da bunları bir arada tutmanın iki yolu var:

- **Hücre dizisi (cell array)**: sıra numarasıyla ulaşılan kutular. Her kutuya istediğini koyarsın.
- **Struct**: adıyla ulaşılan alanlar.

```matlab
c = {'T1', [21 22 24], 'C'};
disp(c{2})

s.ad = 'T1';
s.olcum = [21 22 24];
s.birim = 'C';
disp(s.olcum)
```

```cikti
   21   22   24
   21   22   24
```

İkisi de aynı bilgiyi tutuyor. İlkinde 2. kutunun ölçüm olduğunu senin hatırlaman gerekiyor, ikincisinde adı yazıyor.

## Hangisi ne zaman?

- Aynı türden, sayısı değişen bir liste (adlar, dosyalar): hücre dizisi
- Farklı bilgilerden oluşan tek bir kayıt (öğrenci, direnç, ayarlar): struct
- Aynı biçimde birçok kayıt: struct dizisi

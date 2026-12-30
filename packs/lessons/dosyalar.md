Laboratuvardaki ölçümler sana genelde bir dosya olarak gelir: osiloskoptan bir CSV, bir sensörden metin kaydı. Onları elle yazmak yerine MATLAB’a okutur, hesaplar ve sonucu yine dosyaya yazarsın.

Düz metin dosyalarının çoğu şöyle görünür:

```
0,1.52
1,1.61
2,1.75
```

Her satır bir ölçüm, sütunlar virgülle ayrılmış. Buna CSV (comma separated values) denir.

```matlab
fid = fopen('ornek.csv', 'w');
fprintf(fid, '0,1.5\n1,1.7\n2,1.9\n');
fclose(fid);

A = csvread('ornek.csv');
disp(size(A))
disp(mean(A(:, 1)))
```

```cikti
   3   2
1
```

İlk üç satır örnek dosyayı oluşturuyor, gerçekte dosya elinde hazır olur.

## Önce dosyaya bak

Kod yazmadan önce dosyayı bir metin düzenleyicide aç ve şunlara bak:

- Başlık satırı var mı?
- Ayraç virgül mü, noktalı virgül mü, boşluk mu?
- Ondalık işareti nokta mı, virgül mü?
- Eksik değerler nasıl yazılmış?

## Dosya nerede aranır?

Yalnızca ad yazarsan MATLAB çalıştığı klasöre bakar (Current Folder). Bulamazsa "Unable to find or open" ya da "unable to open file" iletisini alırsın.

Bu uygulamada soruların dosyaları testten önce hazırlanır, sen adıyla açarsın. **Çalıştır** da ilk örnekteki dosyayla çalışır.

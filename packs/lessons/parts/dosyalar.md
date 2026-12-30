# Sayılardan oluşan tablo
> Sayı tablosu okumak

Yalnızca sayı içeren, virgülle ayrılmış dosyalar için `csvread` yeter:

```matlab
fid = fopen('a.csv', 'w');
fprintf(fid, '1,10\n2,20\n3,60\n');
fclose(fid);

A = csvread('a.csv');
t = A(:, 1);
v = A(:, 2);
disp(mean(v))
```

```cikti
30
```

Sonuç bir matristir: satırlar ölçümler, sütunlar büyüklükler.

## Başka ayraçlar

`dlmread(dosya, ayraç)` ayracı senin söylemeni ister:

```matlab
fid = fopen('b.txt', 'w');
fprintf(fid, '1;2;3\n4;5;6\n');
fclose(fid);
disp(dlmread('b.txt', ';'))
```

```cikti
   1   2   3
   4   5   6
```

Sekme için `'\t'` yazılır.

## MATLAB’ın yeni yolu

Yeni sürümlerde önerilen fonksiyon `readmatrix`. Ayracı ve başlığı kendisi bulur. Octave’da olmadığı için sorularda `csvread` ve `dlmread` kullanılıyor, ikisi MATLAB’da da çalışır.

# Başlık satırını atlamak
> Başlık satırı

Sayı bekleyen fonksiyonlar başlıktaki yazıyı okuyamaz. Kaç satır ve sütun atlanacağını söylersin:

```matlab
fid = fopen('s.csv', 'w');
fprintf(fid, 'zaman,akim\n0,0.5\n1,0.7\n');
fclose(fid);
A = dlmread('s.csv', ',', 1, 0);
disp(size(A))
```

```cikti
   2   2
```

`1, 0`: 1 satır atla, 0 sütun atla. Bu iki sayı MATLAB’ın geri kalanının tersine **0’dan** sayılır, yani "kaç tane atlanacak" diye oku.

`csvread('s.csv', 1, 0)` aynı şeydir.

Başlıktaki adlar da gerekiyorsa ilk satırı ayrıca okursun:

```matlab
fid = fopen('s.csv', 'w');
fprintf(fid, 'zaman,akim\n0,0.5\n');
fclose(fid);
fid = fopen('s.csv');
adlar = strsplit(fgetl(fid), ',');
fclose(fid);
disp(adlar{2})
```

```cikti
akim
```

# Satır satır okumak
> Dosyayı satır satır okumak

Düzeni olmayan dosyalarda satırları tek tek ele alırsın. Üç adım: aç, oku, kapat.

```matlab
fid = fopen('n.txt', 'w');
fprintf(fid, 'ilk satir\nikinci\n');
fclose(fid);

fid = fopen('n.txt');
s = fgetl(fid);
while ischar(s)
    fprintf('[%s] %d\n', s, length(s))
    s = fgetl(fid);
end
fclose(fid);
```

```cikti
[ilk satir] 9
[ikinci] 6
```

- `fopen` bir dosya numarası verir. Açamazsa -1 döner, hata vermez.
- `fgetl` (get line) kaldığı yerden bir satır okur. Dosya bitince metin değil -1 verir, `ischar` bunu yakalar.
- Döngünün sonunda bir sonraki satırı okumayı unutursan aynı satırda sonsuza kadar kalırsın.

## Hepsini birden

`fileread('n.txt')` bütün dosyayı tek bir metin olarak verir. Satır sonları `char(10)` karakteridir. Sonra `strrep`, `strsplit` ya da `sscanf` ile işlersin.

`fscanf(fid, '%f')` ise dosyadaki sayıları sırayla okur ve bir sütun yapar.

Dosyayı açtıktan sonra kontrol etmek iyi alışkanlıktır:

```hatali
fid = fopen('olmayan.txt');
if fid == -1
    error('Dosya acilamadi')
end
```

# Dosyaya yazmak
> Dosyaya yazmak

`fprintf`’in ilk değeri dosya numarası olursa ekrana değil dosyaya yazar:

```matlab
t = [0 1 2];
v = [1.5 1.7 1.95];
fid = fopen('c.txt', 'w');
fprintf(fid, '%d %.2f\n', [t; v]);
fclose(fid);
disp(strtrim(fileread('c.txt')))
```

```cikti
0 1.50
1 1.70
2 1.95
```

`[t; v]` iki satırlı bir matris. `fprintf` elemanları sütun sütun aldığı için her satıra bir t ve bir v düştü. `t, v` yazsaydın önce bütün t’ler, sonra bütün v’ler gelirdi.

## Açma biçimleri

- `'r'` okumak (yazmazsan bu)
- `'w'` baştan yazmak, **eski içerik silinir**
- `'a'` sona eklemek

## Kapatmayı unutma

Yazılanlar önce bellekte birikir. `fclose` onları diske geçirir.

Bir matrisi olduğu gibi kaydetmek için `csvwrite('m.csv', A)` yeter. 5 anlamlı basamakla yazar. Daha fazlası için `dlmwrite('m.csv', A, 'precision', 10)`. MATLAB’da yeni önerilen fonksiyon `writematrix`.

# Veriyi temizlemek
> Veriyi temizlemek

Gerçek dosyalar kusursuz değildir.

**İşaret değerleri.** Sensör okuyamayınca -999 ya da 9999 yazmış olabilir:

```matlab
v = [21.5; -999; 22.1; 22.4; -999];
eksik = sum(v == -999);
v(v == -999) = [];
fprintf('%d eksik, ortalama %.1f\n', eksik, mean(v))
```

```cikti
2 eksik, ortalama 22.0
```

Zaman ekseni de varsa satırın tamamını sil: `A(A(:, 2) == -999, :) = [];`

**Ondalık virgül.** Türkçe ayarlı programlar 3,5 yazar. Virgül aynı zamanda ayraç olduğundan sayı ikiye bölünür. Metin olarak okuyup değiştirirsin:

```matlab
s = ['3,5' char(10) '0,25'];
s = strrep(s, ',', '.');
disp(sscanf(s, '%f') * 4)
```

```cikti
   14
    1
```

**Aykırı değerler.** Okuduktan hemen sonra `min`, `max` ve bir `plot` çoğu sorunu gösterir.

Ne silip ne değiştirdiğini betikte bırak. Özgün dosyaya dokunma, temiz halini başka bir adla kaydet.

# Metin ve sayı aynı satırda
> Karışık sütunlar

Bir sütunda ad, ötekinde sayı varsa `textscan` kullanılır. Her sütunun türünü söylersin:

```matlab
fid = fopen('p.csv', 'w');
fprintf(fid, 'led,40\npil,6\nfan,2\n');
fclose(fid);

fid = fopen('p.csv');
c = textscan(fid, '%s %f', 'Delimiter', ',');
fclose(fid);
disp(c{1}{2})
disp(sum(c{2}))
```

```cikti
pil
48
```

- `%s` metin sütunu, sonuç hücre dizisi
- `%f` sayı sütunu, sonuç vektör
- `c{1}` birinci sütunun tamamı, `c{1}{2}` onun ikinci elemanı

Başlık varsa `'HeaderLines', 1` eklersin.

## Satırları parçalamak

Biçim düzensizse satır satır okuyup `strsplit` ile bölersin. "ad=değer" biçimindeki ayar dosyalarında parantezli alan adı işe yarar:

```matlab
p = strsplit('kazanc=2.5', '=');
a.(p{1}) = str2double(p{2});
disp(a.kazanc)
```

```cikti
2.5000
```

MATLAB’da `readtable` karışık sütunları tek satırda okur ve sütunlara adlarıyla ulaşmanı sağlar. Octave’da yoktur.

# Birçok dosya ve grafik
> Birden çok dosya

Dosya adları düzenliyse döngüde üretilir:

```matlab
for k = 1:3
    fid = fopen(sprintf('d%d.csv', k), 'w');
    fprintf(fid, '%d\n', k * [1 2 3]);
    fclose(fid);
end

ort = zeros(1, 3);
for k = 1:3
    ort(k) = mean(csvread(sprintf('d%d.csv', k)));
end
disp(ort)
```

```cikti
   2   4   6
```

Sayısını bilmiyorsan `d = dir('*.csv')` klasördeki dosyaları bir struct dizisi olarak listeler, adlar `d(k).name` içindedir.

## Oku, hesapla, çiz

Bir ölçüm betiğinin iskeleti:

```matlab
csvwrite('olcum.csv', [0 1.1; 1 2.9; 2 5.2; 3 7])

A = csvread('olcum.csv');
t = A(:, 1);
v = A(:, 2);

p = polyfit(t, v, 1);

plot(t, v, 'o', t, polyval(p, t))
xlabel('t (s)')
ylabel('v (V)')
```

İlk satır örnek dosyayı oluşturuyor, kendi ölçümünde ona gerek yok. Grafiği rapora koymak için sonuna bir `print` satırı eklersin.

Yeni bir ölçüm yapınca yalnızca dosya değişir. Grafik ve sonuçlar aynı betikle yenilenir, raporu ne zaman istersen yeniden üretebilirsin.

# Değişkenleri saklamak
> MAT dosyaları

Uzun süren bir hesabın sonucunu kendi biçiminde saklamak için `save` ve `load` var:

```matlab
x = [1 2 3];
ad = 'deneme';
save('is.mat', 'x', 'ad')
clear
load('is.mat')
disp(x)
disp(ad)
```

```cikti
   1   2   3
deneme
```

Değişkenler adları, boyutları ve türleriyle geri gelir. Yuvarlama olmaz.

Ad yazmazsan `save('is.mat')` bütün çalışma alanını kaydeder.

## Dağılmasını önlemek

`load` tek başına yazılınca aynı adlı değişkenlerinin üstüne yazar. Bir struct’a almak daha güvenli:

```matlab
y = 5;
save('k.mat', 'y')
y = 100;
s = load('k.mat');
disp(s.y)
disp(y)
```

```cikti
5
100
```

.mat dosyasını metin düzenleyici ve Excel açamaz. Başkasına vereceğin veriyi CSV olarak kaydet.

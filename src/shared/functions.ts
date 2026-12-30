// Frequent functions with a short Turkish explanation: name | way to call it | what it does.
// Only names that exist in MATLAB and in GNU Octave without extra packages.
const LIST = `
disp | disp(x) | değeri ekrana yazar, adını yazmaz
fprintf | fprintf('%d\\n', x) | biçimlendirilmiş metin yazar
sprintf | sprintf('%.2f', x) | biçimlendirilmiş metni değer olarak verir
num2str | num2str(x) | sayıyı metne çevirir
str2double | str2double(s) | metni sayıya çevirir
input | input('Sayı: ') | klavyeden değer ister
format | format long | ekranda kaç basamak görüneceğini seçer
clc | clc | komut penceresini temizler
clear | clear x | değişkenleri siler
close | close all | grafik pencerelerini kapatır
who | who | değişkenlerin adlarını listeler
whos | whos | değişkenleri boyut ve türleriyle listeler
help | help sqrt | bir fonksiyonun açıklamasını gösterir
class | class(x) | değerin türünü verir
exist | exist('x', 'var') | bir adın tanımlı olup olmadığını söyler
double | double(x) | double türüne çevirir
single | single(x) | tek duyarlıklı kesirli sayıya çevirir
logical | logical(x) | mantıksal değere çevirir
char | char(x) | karaktere çevirir
int32 | int32(x) | 32 bit tam sayıya çevirir
sqrt | sqrt(x) | karekök
abs | abs(x) | mutlak değer
sign | sign(x) | işaret: -1, 0 ya da 1
round | round(x) | en yakın tam sayıya yuvarlar
floor | floor(x) | aşağı yuvarlar
ceil | ceil(x) | yukarı yuvarlar
fix | fix(x) | kesirli kısmı atar
mod | mod(a, b) | bölmeden kalan, işareti bölenle aynı
rem | rem(a, b) | bölmeden kalan, işareti bölünenle aynı
gcd | gcd(a, b) | en büyük ortak bölen
lcm | lcm(a, b) | en küçük ortak kat
factorial | factorial(n) | faktöriyel
isprime | isprime(n) | asal mı
exp | exp(x) | e üzeri x
log | log(x) | doğal logaritma (ln)
log10 | log10(x) | 10 tabanında logaritma
log2 | log2(x) | 2 tabanında logaritma
sin | sin(x) | sinüs, açı radyan
cos | cos(x) | kosinüs, açı radyan
tan | tan(x) | tanjant, açı radyan
asin | asin(x) | ters sinüs, sonuç radyan
acos | acos(x) | ters kosinüs, sonuç radyan
atan | atan(x) | ters tanjant, sonuç radyan
atan2 | atan2(y, x) | (x, y) noktasının açısı, radyan
sind | sind(x) | sinüs, açı derece
cosd | cosd(x) | kosinüs, açı derece
tand | tand(x) | tanjant, açı derece
hypot | hypot(a, b) | karelerin toplamının karekökü
linspace | linspace(a, b, n) | a ile b arasında eşit aralıklı n sayı
zeros | zeros(1, n) | sıfırlardan dizi
ones | ones(1, n) | birlerden dizi
eye | eye(n) | birim matris
rand | rand(1, n) | 0 ile 1 arasında rastgele sayılar
randn | randn(1, n) | normal dağılımlı rastgele sayılar
randi | randi(m, 1, n) | 1 ile m arasında rastgele tam sayılar
length | length(v) | en uzun boyuttaki eleman sayısı
numel | numel(A) | toplam eleman sayısı
size | size(A) | satır ve sütun sayısı
isempty | isempty(x) | boş mu
sum | sum(v) | toplam
prod | prod(v) | çarpım
cumsum | cumsum(v) | birikimli toplam
mean | mean(v) | ortalama
median | median(v) | ortanca
std | std(v) | standart sapma
var | var(v) | varyans
max | max(v) | en büyük eleman
min | min(v) | en küçük eleman
sort | sort(v) | küçükten büyüğe sıralar
unique | unique(v) | tekrarları atar ve sıralar
diff | diff(v) | komşu elemanların farkı
find | find(v > 0) | koşulu sağlayan elemanların yerleri
any | any(v > 0) | en az biri doğru mu
all | all(v > 0) | hepsi doğru mu
fliplr | fliplr(v) | soldan sağa ters çevirir
flipud | flipud(v) | yukarıdan aşağıya ters çevirir
reshape | reshape(A, m, n) | elemanları yeni boyuta dizer
repmat | repmat(A, m, n) | diziyi tekrarlar
transpose | transpose(A) | satırlarla sütunları değiştirir
det | det(A) | determinant
inv | inv(A) | ters matris
rank | rank(A) | matrisin rankı
trace | trace(A) | köşegen toplamı
norm | norm(v) | vektörün uzunluğu
dot | dot(a, b) | skaler çarpım
cross | cross(a, b) | vektörel çarpım
isequal | isequal(a, b) | iki değer aynı mı
strcmp | strcmp(a, b) | iki metin aynı mı
strrep | strrep(s, 'a', 'b') | metin içinde değiştirir
strsplit | strsplit(s, ',') | metni parçalara ayırır
strjoin | strjoin(c, ', ') | parçaları birleştirir
strtrim | strtrim(s) | baştaki ve sondaki boşlukları atar
upper | upper(s) | büyük harfe çevirir
lower | lower(s) | küçük harfe çevirir
isnan | isnan(x) | NaN olan elemanlar
isnumeric | isnumeric(x) | sayısal mı
ischar | ischar(x) | karakter dizisi mi
cell | cell(1, n) | boş hücre dizisi
struct | struct('ad', 'Ece') | alanlı kayıt oluşturur
fieldnames | fieldnames(s) | kaydın alan adları
cellfun | cellfun(@numel, c) | her hücreye fonksiyon uygular
arrayfun | arrayfun(f, v) | her elemana fonksiyon uygular
error | error('mesaj') | hata verip durur
warning | warning('mesaj') | uyarı yazar
tic | tic | kronometreyi başlatır
toc | toc | geçen süreyi verir
plot | plot(x, y) | çizgi grafik çizer
figure | figure | yeni grafik penceresi açar
hold | hold on | sonraki çizimleri aynı grafiğe ekler
grid | grid on | ızgarayı açar
title | title('Başlık') | grafiğin başlığı
xlabel | xlabel('t (s)') | yatay eksenin adı
ylabel | ylabel('V (V)') | dikey eksenin adı
legend | legend('a', 'b') | çizgilerin adlarını gösterir
axis | axis([xmin xmax ymin ymax]) | eksen sınırları
subplot | subplot(m, n, k) | pencereyi bölmelere ayırır
bar | bar(x, y) | çubuk grafik
stem | stem(n, y) | ayrık işaret grafiği
hist | hist(v) | dağılım grafiği
meshgrid | meshgrid(x, y) | iki boyutlu ızgara koordinatları
surf | surf(X, Y, Z) | yüzey çizer
mesh | mesh(X, Y, Z) | ağ yüzeyi çizer
contour | contour(X, Y, Z) | eş yükselti eğrileri
polyfit | polyfit(x, y, n) | noktalara polinom uydurur
polyval | polyval(p, x) | polinomun değeri
roots | roots(p) | polinomun kökleri
interp1 | interp1(x, y, xi) | ara değer bulur
fzero | fzero(f, x0) | fonksiyonun sıfırını bulur
trapz | trapz(x, y) | yamuk kuralıyla integral
integral | integral(f, a, b) | belirli integral
ode45 | ode45(f, [0 T], y0) | diferansiyel denklem çözer
real | real(z) | gerçek kısım
imag | imag(z) | sanal kısım
conj | conj(z) | eşlenik
angle | angle(z) | faz açısı, radyan
fft | fft(x) | hızlı Fourier dönüşümü
asind | asind(x) | ters sinüs, sonuç derece
acosd | acosd(x) | ters kosinüs, sonuç derece
atand | atand(x) | ters tanjant, sonuç derece
logspace | logspace(0, 5, 100) | logaritmik eşit aralıklı sayılar
magic | magic(n) | sihirli kare, denemeler için hazır matris
diag | diag(v) | köşegeni alır ya da köşegen matris kurar
cumprod | cumprod(v) | birikimli çarpım
mode | mode(v) | en sık geçen değer
corrcoef | corrcoef(x, y) | korelasyon katsayıları
ismember | ismember(a, v) | listede var mı
strcmpi | strcmpi(a, b) | büyük/küçük harfe bakmadan karşılaştırır
strfind | strfind(s, 'a') | metin içinde yerini bulur
sscanf | sscanf(s, '%f') | metindeki sayıları okur
isfield | isfield(s, 'ad') | bu adda alan var mı
rmfield | rmfield(s, 'ad') | alanı siler
nargin | nargin | fonksiyonun kaç değerle çağrıldığı
assert | assert(kosul) | koşul yanlışsa hata verir
which | which sum | bir adın nereden geldiğini gösterir
clf | clf | grafik penceresini temizler
xlim | xlim([a b]) | yatay eksenin sınırları
ylim | ylim([a b]) | dikey eksenin sınırları
zlabel | zlabel('z') | üçüncü eksenin adı
semilogx | semilogx(x, y) | yatay ekseni logaritmik grafik
semilogy | semilogy(x, y) | dikey ekseni logaritmik grafik
loglog | loglog(x, y) | iki ekseni de logaritmik grafik
stairs | stairs(x, y) | basamaklı grafik
area | area(x, y) | altı dolu grafik
errorbar | errorbar(x, y, e) | hata çubuklu grafik
plot3 | plot3(x, y, z) | uzayda çizgi
imagesc | imagesc(A) | matrisi renkli resim olarak gösterir
colorbar | colorbar | renk ölçeğini gösterir
colormap | colormap(gray) | renk haritasını seçer
print | print('-dpng', 'ad.png') | grafiği dosyaya kaydeder
cond | cond(A) | koşul sayısı
poly | poly(r) | köklerden polinom
polyder | polyder(p) | polinomun türevi
polyint | polyint(p) | polinomun integrali
conv | conv(p, q) | polinom çarpımı, katlama
deconv | deconv(p, q) | polinom bölmesi
fminbnd | fminbnd(f, a, b) | aralıktaki en küçük noktayı bulur
cumtrapz | cumtrapz(x, y) | birikimli integral
gradient | gradient(y, h) | aynı uzunlukta sayısal türev
odeset | odeset('RelTol', 1e-6) | ode45 ayarları
ifft | ifft(X) | ters Fourier dönüşümü
filter | filter(b, a, x) | sayısal süzgeç
fopen | fopen('ad.txt', 'w') | dosya açar
fclose | fclose(fid) | dosyayı kapatır
fgetl | fgetl(fid) | dosyadan bir satır okur
fscanf | fscanf(fid, '%f') | dosyadan sayıları okur
fileread | fileread('ad.txt') | dosyanın tamamını metin olarak okur
textscan | textscan(fid, '%s %f', 'Delimiter', ',') | karışık sütunları okur
csvread | csvread('ad.csv') | virgülle ayrılmış sayıları okur
csvwrite | csvwrite('ad.csv', A) | matrisi virgülle ayırarak yazar
dlmread | dlmread('ad.txt', ';') | ayracı verilen sayı tablosunu okur
dlmwrite | dlmwrite('ad.txt', A, ';') | matrisi verilen ayraçla yazar
save | save('ad.mat', 'x') | değişkenleri dosyaya kaydeder
load | load('ad.mat') | değişkenleri dosyadan geri alır`

export interface Entry { name: string; usage: string; tr: string }
export const FUNCTIONS: Entry[] = LIST.trim().split('\n').map(l => { const [name, usage, tr] = l.split(' | '); return { name, usage, tr } })
export const FUNCTION_NAMES = new Set(FUNCTIONS.map(f => f.name))

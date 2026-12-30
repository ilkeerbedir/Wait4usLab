# Seri, paralel ve bölücüler
> Temel devreler

Seri dirençler toplanır. Paralellerde iletkenlikler toplanır:

```matlab
R = [100 220 330];
seri = sum(R);
paralel = 1 / sum(1 ./ R);
fprintf('%.0f %.1f\n', seri, paralel)
```

```cikti
650 56.9
```

Paralel eşdeğer her zaman en küçük dirençten küçüktür. Sonucunu bununla sınayabilirsin.

## Gerilim bölücü

V2 = E · R2 / (R1 + R2). Çıkışa bir yük bağlanınca R2 ile paralel olur ve gerilim düşer.

## LED direnci

LED üzerinde yaklaşık sabit bir gerilim düşer. Direnç kalan gerilimi alır:

R = (E - Vd) / I

```matlab
E = 9;
Vd = 2.1;
I = 15e-3;
R = (E - Vd) / I;
fprintf('%.0f ohm\n', R)
```

```cikti
460 ohm
```

Bu değerde direnç satılmaz. E12 serisi 10, 12, 15, 18, 22, 27, 33, 39, 47, 56, 68, 82 ve bunların 10’un kuvvetleriyle çarpımlarından oluşur. 470 ohm en yakınıdır.

# Düğüm yöntemi
> Düğüm yöntemi

Bilinmeyenler düğüm gerilimleridir. Her düğüm için "çıkan akımların toplamı 0" yazılır.

Bir düğüm düşün: 10 V kaynağa 1 kΩ, toprağa 1 kΩ ve 2 kΩ ile bağlı.

(V - 10)/1000 + V/1000 + V/2000 = 0

V’leri toplayınca: V · (iletkenlikler toplamı) = 10/1000

```matlab
G = 1/1000 + 1/1000 + 1/2000;
V = (10 / 1000) / G;
disp(V)
```

```cikti
4
```

## Matris kuralı

Birden çok düğüm varsa G · V = J sistemi çıkar ve matris bakarak yazılabilir:

- G(k, k): k. düğüme bağlı **bütün** iletkenliklerin toplamı
- G(k, m): k ile m arasındaki iletkenliğin **eksilisi**, bağlı değillerse 0
- J(k): k. düğüme kaynaklardan giren akım

```matlab
G = [1/100 + 1/50, -1/50
     -1/50, 1/50 + 1/200];
J = [5/100; 0];
V = G \ J;
fprintf('%.3f\n', V)
```

```cikti
3.571
2.857
```

Burada 5 V kaynak 100 ohm ile 1. düğüme bağlı, iki düğüm arasında 50 ohm, 2. düğümden toprağa 200 ohm var.

Bağımsız kaynaklar ve dirençlerden oluşan devrede G her zaman simetriktir. Değilse bir yeri yanlış yazmışsındır.

# Çevre yöntemi
> Çevre yöntemi

Bilinmeyenler çevre akımlarıdır. Her kapalı çevrede bir akım seçer (hepsini saat yönünde al) ve gerilim yasasını yazarsın.

Matris kuralı düğüm yönteminin ikizidir:

- A(k, k): k. çevredeki dirençlerin toplamı
- A(k, m): iki çevrenin ortak direncinin eksilisi
- b(k): çevredeki kaynakların akımla aynı yönde olanlarının toplamı

```matlab
R1 = 10;
R2 = 20;
R3 = 30;
A = [R1 + R3, -R3; -R3, R2 + R3];
b = [12; 0];
I = A \ b;
fprintf('I1 = %.3f A, I2 = %.3f A\n', I)
fprintf('ortak kol %.3f A\n', I(1) - I(2))
```

```cikti
I1 = 0.545 A, I2 = 0.327 A
ortak kol 0.218 A
```

Bir akım eksi çıkarsa gerçek yönü seçtiğinin tersidir, denklemi yeniden yazman gerekmez.

## Hangisini seçmeli?

Düğüm sayısı çevre sayısından azsa düğüm, tersi durumda çevre yöntemi daha küçük bir matris verir. Merdiven gibi düzenli devrelerde matrisi döngüyle doldurabilir ya da sondan başa eşdeğer direnç alarak ilerleyebilirsin.

# Kaynakları tek tek almak
> Toplamsallık

Devre lineerse, birden çok kaynağın etkisi ayrı ayrı bulunup toplanabilir:

1. Bir kaynağı bırak, diğerlerini kapat.
2. Aradığın gerilimi ya da akımı bul.
3. Bütün kaynaklar için tekrarla ve topla.

Kapatmak: gerilim kaynağı 0 V, yani **kısa devre**. Akım kaynağı 0 A, yani **açık devre**.

```matlab
R1 = 100;
R2 = 200;
R3 = 300;
V = @(E1, E2) (E1 / R1 + E2 / R2) / (1/R1 + 1/R2 + 1/R3);
fprintf('%.3f + %.3f = %.3f\n', V(12, 0), V(0, 6), V(12, 6))
```

```cikti
6.545 + 1.636 = 8.182
```

Güçler toplanamaz, çünkü güç akımın karesine bağlıdır. Önce akımları topla, sonra gücü hesapla. Diyot gibi lineer olmayan elemanlarda da yöntem geçersizdir.

# Thévenin eşdeğeri
> Eşdeğer devre

Kaynak ve dirençlerden oluşan her devre, iki ucundan bakınca tek bir kaynak ve seri bir direnç gibi davranır:

- Vth: uçlar açıkken gerilim
- Rth: kaynaklar kapatılınca uçlardan görülen direnç

```matlab
E = 15;
R1 = 1000;
R2 = 2000;
Vth = E * R2 / (R1 + R2);
Rth = R1 * R2 / (R1 + R2);
RL = [100 1000 10000];
VL = Vth * RL ./ (Rth + RL);
fprintf('%.2f V\n', VL)
```

```cikti
1.30 V
6.00 V
9.38 V
```

Bir kez eşdeğeri bulduktan sonra bütün yükleri tek satırda hesapladın. Küçük yük direnci gerilimi çok düşürüyor.

Laboratuvarda da ölçülebilir: önce uçları açık bırakıp Vth’yi, sonra bilinen bir yükle gerilimi ölçersin.

# Güç ve verim
> Güç ve verim

P = V · I = I² · R = V² / R

```matlab
E = 10;
Ri = 50;
RL = [10 50 250];
I = E ./ (Ri + RL);
P = I .^ 2 .* RL;
n = RL ./ (Ri + RL);
fprintf('%5.0f ohm: %.3f W, verim %.0f\n', [RL; P; 100 * n])
```

```cikti
   10 ohm: 0.278 W, verim 17
   50 ohm: 0.500 W, verim 50
  250 ohm: 0.278 W, verim 83
```

En çok güç yük iç dirence eşitken alınır, ama o noktada gücün yarısı kaynağın içinde ısıya dönüşür. Haberleşmede güç aktarımı, enerji dağıtımında verim önemlidir.

`fprintf` bir matris alınca elemanları sütun sütun yazar. Üç satırlı matris bu yüzden satır satır bir tablo verdi.

## Birim hataları

Volt çarpı miliamper miliwatt verir. Değişken adına birimi yazmak (`I_mA`) ya da hepsini baştan ampere çevirmek karışıklığı önler.

# Kondansatörün dolması
> Geçici rejim

Direnç üzerinden dolan kondansatörün gerilimi:

v(t) = E · (1 - e^(-t / RC))

```matlab
E = 5;
R = 10e3;
C = 47e-6;
tau = R * C;
t = [1 3 5] * tau;
fprintf('%.2f V\n', E * (1 - exp(-t / tau)))
```

```cikti
3.16 V
4.75 V
4.97 V
```

τ = R·C zaman sabitidir. 1τ sonunda %63, 3τ sonunda %95, 5τ sonunda %99 dolar.

## Belli bir gerilime ne zaman ulaşır?

Formülden t’yi çekersin: t = -τ · ln(1 - v/E)

```matlab
tau = 0.47;
t = -tau * log(1 - 3.3 / 5);
fprintf('%.3f s\n', t)
```

```cikti
0.507 s
```

Boşalırken v = V0 · e^(-t/τ). Bobinli devrede akım aynı biçimde davranır ve τ = L / R olur.

Formülü bilmesen de `ode45` ile çözebilirsin. İkisini karşılaştırmak iyi bir alıştırmadır.

# Frekans yanıtı
> Frekans yanıtı

Kondansatörün empedansı frekansla değiştiği için devrenin kazancı da değişir. RC alçak geçiren süzgeçte:

H = 1 / (1 + iωRC)

```matlab
R = 1000;
C = 100e-9;
f = 10 .^ linspace(1, 6, 200);
H = 1 ./ (1 + 2i * pi * f * R * C);
semilogx(f, 20 * log10(abs(H)))
grid on
xlabel('f (Hz)')
ylabel('kazanc (dB)')
fc = 1 / (2 * pi * R * C);
fprintf('kesim %.0f Hz\n', fc)
```

```cikti
kesim 1592 Hz
```

- Kesim frekansının altında kazanç yaklaşık 0 dB: işaret geçer.
- Kesim frekansında -3 dB: genlik 0.707 katına iner.
- Üstünde her on katta 20 dB düşer.

Faz için `angle(H) * 180 / pi` çizilir.

## Rezonans

Seri RLC’de bobin ile kondansatörün empedansları f0 = 1 / (2π√(LC)) frekansında birbirini götürür ve akım en büyük olur. Formülle bulduğun değeri, empedansı bir frekans aralığında tarayarak doğrulayabilirsin.

MATLAB bir hesap makinesi gibi çalışır, farkı sonuçları adlarıyla hatırlamasıdır. Bir değere ad verdiğinde bir değişken (variable) oluşur ve sonraki satırlarda sayının kendisi yerine o adı kullanırsın.

```matlab
uzunluk = 4;
genislik = 2.5;
alan = uzunluk * genislik;
disp(alan)
```

```cikti
10
```

Kod yukarıdan aşağıya, satır satır çalışır. `disp` parantezin içindeki değeri ekrana yazar. Kesirli sayılarda virgül değil nokta kullanılır.

## Çalışma alanı

Oluşturduğun değişkenler çalışma alanında (workspace) durur. Kodu çalıştırdıktan sonra alttaki Değişkenler sekmesi bu alanı gösterir: adı, boyutu, türü ve değeri. MATLAB’ın kendi penceresinde de Workspace adında aynı bilgiyi veren bir panel var.

Boyut sütununda tek bir sayı için bile 1x1 yazar. Çünkü MATLAB’da her şey satır ve sütunlardan oluşan bir tablodur, tek sayı da bir satır bir sütunluk en küçük tablodur.

## Bu uygulamada sorular

- **Çalıştır** kodunu bir kez çalıştırır, ekrana yazılanları ve değişkenleri gösterir.
- **Kontrol et** kodunu birkaç testle dener. Çoğu soruda ekrandaki yazıya değil, değişkenlerin değerine bakılır. Bu yüzden değişken adlarını sorudaki gibi yazmalısın.
- Bazı sorularda değişkenler **hazır gelir**. Onları tanımlamadan kullanırsın. Testler aynı kodu başka değerlerle de dener, yani sayıyı elle yazmak yetmez.

Bir kod her çalıştırmada boş bir çalışma alanıyla başlar. Önceki çalıştırmadan kalan bir şey olmaz.

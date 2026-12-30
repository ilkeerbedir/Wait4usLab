Kod yazmanın büyük kısmı, çalışmayan kodu anlamaktır. Hata ayıklama (debugging) bir yetenek değil yöntemdir: tahmin etmek yerine adım adım bakarsın.

## Üç tür hata

1. **Söz dizimi hatası**: eksik parantez, unutulan `end`. Kod hiç çalışmaz.
2. **Çalışma hatası**: tanımsız ad, uymayan boyut. Kod o satıra kadar çalışır, orada durur.
3. **Sessiz hata**: kod çalışır, sonuç yanlıştır. En zoru budur, çünkü ileti yoktur.

## Yöntem

- İletiyi sonuna kadar oku ve satır numarasına git.
- O satırdaki her değişkenin boyutuna ve değerine bak. Uygulamada Değişkenler sekmesi bunu gösterir.
- Kodu küçült: sorun hâlâ varken silebildiğin her şeyi sil.
- Cevabını elle bildiğin küçük bir örnekle dene.
- Bir seferde tek bir şey değiştir.

```matlab
v = [2 4 9];
ort = sum(v) / numel(v);
fprintf('toplam %d, eleman %d, ortalama %d\n', sum(v), numel(v), ort)
```

```cikti
toplam 15, eleman 3, ortalama 5
```

Ara değerleri böyle yazdırınca hangi adımın yanlış olduğu hemen görünür. Bu konudaki soruların çoğunda sana bozuk bir kod verilecek.

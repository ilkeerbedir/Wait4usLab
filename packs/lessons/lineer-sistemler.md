Birkaç bilinmeyeni olan birinci dereceden denklemler bir lineer sistem oluşturur. Devre analizinden statiğe kadar her yerde çıkarlar. MATLAB’da çözmek tek satırdır, asıl iş denklemleri matrise dökmektir.

2x + y = 7 ve x - 3y = -7 sistemi:

```matlab
A = [2 1; 1 -3];
b = [7; -7];
x = A \ b;
disp(x)
```

```cikti
   2
   3
```

- `A` katsayılar: her satır bir denklem, her sütun bir bilinmeyen.
- `b` sağ taraf: sütun vektörü.
- `A \ b` çözümü sütun vektörü olarak verir: önce x, sonra y.

## Kontrol et

Çözümü yerine koymak her zaman mümkün ve tek satır:

```matlab
A = [2 1; 1 -3];
x = [2; 3];
disp(A * x)
```

```cikti
   7
  -7
```

Sonuç `b` ile aynı çıktı. Bu kontrolü alışkanlık haline getir.

MATLAB karmaşık sayılarla sıradan sayılar gibi çalışır. Sanal birim `1i` ile yazılır:

```matlab
z = 3 + 4i;
disp(real(z))
disp(imag(z))
disp(abs(z))
```

```cikti
3
4
5
```

`abs` karmaşık sayılarda genliği verir: başlangıç noktasına uzaklık.

## Neden elektrikte bu kadar önemli?

Alternatif akımda gerilim ve akım aynı frekansta salınan sinüslerdir, yalnızca genlikleri ve başlangıç açıları farklıdır. Bir sinüsü bu iki bilgiyle, yani tek bir karmaşık sayıyla temsil edebilirsin. Bu sayıya **fazör** denir.

Fazörlerle:

- sinüsleri toplamak karmaşık sayıları toplamaktır,
- bobin ve kondansatör birer "karmaşık direnç" (empedans) olur,
- Ohm yasası ve bütün devre yöntemleri aynen geçerli kalır.

Diferansiyel denklem çözmek yerine cebir yaparsın.

---
title: Versione compatta con map
---

`map(int, ...)` applica `int` a ogni elemento. Possiamo combinarlo con lo
unpacking per assegnare i due numeri in una sola riga:

```python
with open("input.txt") as f:
    a, b = map(int, f.read().split())

print(a + b)
```

Questa versione è equivalente alla precedente, ma più idiomatica. Attenzione:
`a, b = ...` richiede esattamente due valori. Se il file contenesse tre numeri,
Python solleverebbe un `ValueError`.

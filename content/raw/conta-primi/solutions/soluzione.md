---
title: Conteggio con controllo fino alla radice
---

Per ogni numero si escludono subito i valori minori di 2 e i pari maggiori di 2, poi si provano solo i divisori dispari fino a `d * d <= n`.

```python
def conta_primi(numeri):
    conteggio = 0

    for n in numeri:
        if n < 2:
            continue
        if n == 2:
            conteggio += 1
            continue
        if n % 2 == 0:
            continue

        primo = True
        d = 3
        while d * d <= n:
            if n % d == 0:
                primo = False
                break
            d += 2

        if primo:
            conteggio += 1

    return conteggio
```

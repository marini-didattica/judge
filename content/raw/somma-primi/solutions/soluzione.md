---
title: Somma con controllo di primalità
---

Si somma un numero solo se è primo. I casi piccoli e i pari vengono scartati subito; per gli altri si provano i divisori dispari fino alla radice quadrata.

```python
def somma_primi(numeri):
    totale = 0

    for n in numeri:
        if n < 2:
            continue
        if n == 2:
            totale += 2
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
            totale += n

    return totale
```

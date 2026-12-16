---
title: Somma e somma dei quadrati
---

Dette `x` e `y` le due assenti, dalla somma dei numeri si ottiene `S = x + y` e dalla somma dei quadrati si ottiene `Q = x² + y²`. Allora `(x - y)² = 2Q - S²`; con la radice intera si ricavano i due valori.

```python
import math


def numeri_mancanti(numeri, n):
    somma = 0
    somma_quadrati = 0
    for x in numeri:
        somma += x
        somma_quadrati += x * x

    totale = n * (n + 1) // 2
    totale_quadrati = n * (n + 1) * (2 * n + 1) // 6

    s = totale - somma
    q = totale_quadrati - somma_quadrati
    differenza = math.isqrt(2 * q - s * s)

    minore = (s - differenza) // 2
    maggiore = (s + differenza) // 2
    return [minore, maggiore]
```

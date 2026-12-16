---
title: Formula di Gauss
---

La somma attesa da 1 a `n` è `n * (n + 1) // 2`. Sottraendo uno per uno gli elementi della lista si ottiene il numero mancante, con memoria costante.

```python
def numero_mancante(numeri, n):
    mancante = n * (n + 1) // 2
    for numero in numeri:
        mancante -= numero
    return mancante
```

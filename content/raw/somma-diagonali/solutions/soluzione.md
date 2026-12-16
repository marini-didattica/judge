---
title: Due diagonali con il centro contato una volta
---

Si sommano contemporaneamente principale e secondaria, poi se la matrice ha dimensione dispari si sottrae il valore centrale, che è stato contato due volte.

```python
def somma_diagonali(matrice):
    n = len(matrice)
    somma = 0
    for i in range(n):
        somma += matrice[i][i] + matrice[i][n - 1 - i]

    if n % 2 == 1:
        somma -= matrice[n // 2][n // 2]

    return somma
```

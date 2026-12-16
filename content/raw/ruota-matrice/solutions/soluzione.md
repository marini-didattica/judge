---
title: Nuova matrice con indici ruotati
---

Si costruisce una nuova matrice vuota e si riempie con la formula `risultato[i][j] = matrice[n - 1 - j][i]`, senza modificare l'originale.

```python
def ruota_matrice(matrice):
    n = len(matrice)
    return [
        [matrice[n - 1 - j][i] for j in range(n)]
        for i in range(n)
    ]
```

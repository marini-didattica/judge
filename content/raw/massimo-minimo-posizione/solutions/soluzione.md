---
title: Una scansione con massimo, minimo e indice
---

Si parte dal primo elemento e si aggiornano massimo, minimo e posizione del massimo. Il confronto `>` aggiorna solo alla prima occorrenza del massimo.

```python
def massimo_minimo_posizione(numeri):
    massimo = numeri[0]
    minimo = numeri[0]
    posizione = 0

    for i in range(1, len(numeri)):
        if numeri[i] > massimo:
            massimo = numeri[i]
            posizione = i
        if numeri[i] < minimo:
            minimo = numeri[i]

    return (massimo, minimo, posizione)
```

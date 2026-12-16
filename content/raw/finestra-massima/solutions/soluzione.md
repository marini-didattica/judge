---
title: Somma scorrevole
---

Si calcola la somma della prima finestra con un ciclo (senza slicing), poi a ogni passo si toglie l'elemento che esce e si aggiunge quello che entra.

```python
def finestra_massima(numeri, k):
    somma = 0
    for i in range(k):
        somma += numeri[i]

    massima = somma
    for i in range(k, len(numeri)):
        somma += numeri[i] - numeri[i - k]
        if somma > massima:
            massima = somma

    return massima
```

---
title: Due indici e scambio
---

Un indice parte da sinistra e uno da destra; si scambiano gli elementi e ci si avvicina al centro finché i due indici non si incontrano. Nessuna nuova lista e nessun metodo `reverse()`.

```python
def inverti(lista):
    sinistra = 0
    destra = len(lista) - 1

    while sinistra < destra:
        lista[sinistra], lista[destra] = lista[destra], lista[sinistra]
        sinistra += 1
        destra -= 1
```

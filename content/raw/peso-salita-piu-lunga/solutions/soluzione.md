---
title: Scansione delle salite
---

Si scorre la lista mantenendo lunghezza e somma della salita corrente. Quando la lunghezza supera il massimo, oppure è uguale ma la somma è maggiore, si aggiorna il risultato.

```python
def peso_salita_piu_lunga(numeri):
    lunghezza = 1
    somma = numeri[0]
    miglior_lunghezza = 1
    miglior_somma = numeri[0]

    for i in range(1, len(numeri)):
        if numeri[i] > numeri[i - 1]:
            lunghezza += 1
            somma += numeri[i]
        else:
            lunghezza = 1
            somma = numeri[i]

        if lunghezza > miglior_lunghezza or (
            lunghezza == miglior_lunghezza and somma > miglior_somma
        ):
            miglior_lunghezza = lunghezza
            miglior_somma = somma

    return miglior_somma
```

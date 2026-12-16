---
title: Lista di conteggio
---

Ogni valore è tra 1 e `n`, quindi una lista di `n + 1` contatori sostituisce un dizionario. Scorrendo i conteggi dal più piccolo al più grande, il confronto `>` conserva il valore minore in caso di parità.

```python
def numero_piu_frequente(numeri):
    conteggi = [0] * (len(numeri) + 1)
    for numero in numeri:
        conteggi[numero] += 1

    valore = 1
    massimo = 0
    for v in range(1, len(conteggi)):
        if conteggi[v] > massimo:
            massimo = conteggi[v]
            valore = v

    return valore
```

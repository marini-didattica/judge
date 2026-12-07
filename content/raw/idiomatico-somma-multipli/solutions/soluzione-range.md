---
title: Soluzione con range
---

`range(0, n, 3)` produce i multipli di 3 compresi tra 0 incluso e `n` escluso.
La funzione `sum` somma direttamente tutti i valori prodotti.

```python
def somma_multipli_di_tre(n):
    return sum(range(0, n, 3))
```

Se `n` è minore o uguale a zero, `range` è vuoto e `sum` restituisce `0`.

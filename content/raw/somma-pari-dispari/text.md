---
id: ecb7e098-e6ae-46cc-8993-9324de6c9f56
title: Somma dei pari e dei dispari
subtitle: Calcola separatamente la somma dei numeri pari e dei numeri dispari
difficulty: 2
tags: [liste, cicli, condizioni, funzioni]
time-limit: 2000
memory-limit: 16
mode: function
entry: somma_pari_dispari
---
Implementa la funzione:

```python
def somma_pari_dispari(numeri):
    ...
```

La funzione riceve una lista di numeri interi (anche vuota) e deve restituire
una tupla `(somma_pari, somma_dispari)`.

Un numero è pari se `numero % 2 == 0`, altrimenti è dispari (questo vale anche
per i numeri negativi).

### Esempio

```python
somma_pari_dispari([1, 2, 3, 4]) == (6, 4)
somma_pari_dispari([]) == (0, 0)
```

## Complessità

La soluzione deve essere **O(n)** nel tempo e usare **O(1)** memoria
aggiuntiva. Il test grande (800.000 elementi) ha un limite di memoria stretto:
non copiare né ordinare la lista.

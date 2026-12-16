---
id: 75595f42-a157-4118-bce9-3b092cc4879d
title: Conteggio categorie
subtitle: Conta quanti numeri sono positivi, negativi o zero
difficulty: 1
tags: [liste, cicli, condizioni, funzioni]
time-limit: 2000
memory-limit: 16
mode: function
entry: conta_categorie
---
Implementa la funzione:

```python
def conta_categorie(numeri):
    ...
```

La funzione riceve una lista di numeri interi (anche vuota) e deve restituire
una tupla `(positivi, negativi, zeri)` con i rispettivi conteggi. Lo zero non è
né positivo né negativo.

### Esempio

```python
conta_categorie([3, -1, 0, 4, 0]) == (2, 1, 2)
```

## Complessità

La soluzione deve essere **O(n)** nel tempo e usare **O(1)** memoria
aggiuntiva. Il test grande (800.000 elementi) ha un limite di memoria stretto:
non copiare né ordinare la lista.

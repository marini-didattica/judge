---
id: db1d9a7f-0382-4110-a89f-7b56c2b0ee16
title: Finestra più pesante
subtitle: Trova la somma massima di k elementi consecutivi
difficulty: 4
tags: [liste, finestra, scorrimento, funzioni]
time-limit: 2000
memory-limit: 128
mode: function
entry: finestra_massima
---
Implementa la funzione:

```python
def finestra_massima(numeri, k):
    ...
```

La funzione riceve una lista di interi e un intero `1 <= k <= len(numeri)` e
deve restituire la **somma massima** di `k` elementi consecutivi della lista.
I numeri possono essere negativi.

### Esempio

```python
finestra_massima([1, 2, 3, 4], 2) == 7   # finestra [3, 4]
finestra_massima([-5, -2, -8], 2) == -7  # finestra [-5, -2]
```

**Vincolo:** la soluzione deve essere **O(n)**. Il test grande usa una finestra
ampia: ricalcolare la somma di ogni finestra va oltre il limite di tempo; serve
una somma scorrevole.

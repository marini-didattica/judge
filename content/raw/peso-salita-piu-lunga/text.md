---
id: 470c0723-15fc-4833-a791-b0560343f132
title: Peso della salita più lunga
subtitle: Trova la somma degli elementi della più lunga sequenza crescente consecutiva
difficulty: 4
tags: [liste, scansione, algoritmi, funzioni]
time-limit: 2000
memory-limit: 16
mode: function
entry: peso_salita_piu_lunga
---
Implementa la funzione:

```python
def peso_salita_piu_lunga(numeri):
    ...
```

Una **salita** è una sequenza contigua di elementi strettamente crescenti
(`numeri[i] < numeri[i+1] < ...`). La funzione riceve una lista non vuota di
interi e deve restituire la **somma degli elementi** della salita più lunga.

Se ci sono più salite della stessa lunghezza massima, restituisci la somma più
grande.

### Esempio

```python
peso_salita_piu_lunga([1, 2, 3, 0, 4, 5]) == 6   # [1, 2, 3]
peso_salita_piu_lunga([5, 4, 3]) == 5             # una sola salita di un elemento
peso_salita_piu_lunga([-1, 0, 1, 2, -5, 1, 2, 3, 4]) == 10  # [1, 2, 3, 4]
```

## Complessità

La soluzione deve essere **O(n)** nel tempo e usare **O(1)** memoria
aggiuntiva, aggiornando la salita corrente mentre scorri la lista. I test
grandi (una salita di 800.000 elementi e 2.000.000 di elementi con tante
salite) fanno fallire soluzioni quadratiche, copie/slicing della lista o
soluzioni che memorizzano tutte le salite.

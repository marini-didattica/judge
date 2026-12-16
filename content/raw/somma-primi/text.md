---
id: 99217b5e-9157-4eb2-a6d3-ed93605215e6
title: Somma dei numeri primi
subtitle: Somma tutti i numeri primi presenti in una lista
difficulty: 3
tags: [liste, numeri-primi, cicli, funzioni]
time-limit: 2000
memory-limit: 16
mode: function
entry: somma_primi
---
Implementa la funzione:

```python
def somma_primi(numeri):
    ...
```

La funzione riceve una lista di interi (anche vuota) e deve restituire la
somma di tutti i numeri primi presenti. I numeri minori di 2 non sono primi.

### Esempio

```python
somma_primi([2, 3, 4, 5]) == 10
somma_primi([0, 1, -2, 8]) == 0
```

## Complessità

La soluzione deve essere **O(n · √m)** nel tempo, dove `m` è il valore massimo
della lista, e usare **O(1)** memoria aggiuntiva: per ogni numero controlla i
divisori fino a `√n` senza copiare né ordinare la lista. I test grandi
(800.000 numeri pari e 67.500 primi tra 1000 e 2000) fanno fallire soluzioni
che creano copie, ordinano la lista o provano tutti i divisori fino a `n`.

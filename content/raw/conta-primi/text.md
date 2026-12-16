---
id: f54c35c4-d446-4922-a5ed-15315202a59a
title: Numeri primi in lista
subtitle: Conta quanti numeri della lista sono primi
difficulty: 3
tags: [liste, numeri-primi, cicli, funzioni]
time-limit: 2000
memory-limit: 16
mode: function
entry: conta_primi
---
Implementa la funzione:

```python
def conta_primi(numeri):
    ...
```

La funzione riceve una lista di interi (anche vuota) e deve restituire quanti
numeri sono primi. Ricorda che i numeri minori di 2 non sono primi.

### Esempio

```python
conta_primi([2, 3, 4, 5, 6, 7]) == 4
conta_primi([0, 1, -3, 8]) == 0
```

## Complessità

La soluzione deve essere **O(n · √m)** nel tempo, dove `m` è il valore massimo
della lista, e usare **O(1)** memoria aggiuntiva: per ogni numero controlla i
divisori fino a `√n` senza copiare né ordinare la lista. I test grandi
(800.000 numeri pari e 67.500 primi tra 1000 e 2000) fanno fallire soluzioni
che creano copie, ordinano la lista o provano tutti i divisori fino a `n`.

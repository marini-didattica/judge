---
id: fb3a0256-ebec-4bb1-944d-85ed3721beb8
title: Somma della diagonale
subtitle: Calcola la somma degli elementi sulla diagonale principale di una matrice quadrata
difficulty: 3
tags: [matrici, liste, cicli, funzioni]
time-limit: 2000
memory-limit: 16
mode: function
entry: somma_diagonale
---
Implementa la funzione:

```python
def somma_diagonale(matrice):
    ...
```

La funzione riceve una matrice quadrata `n x n` di interi (rappresentata come
lista di liste) e deve restituire la somma degli elementi sulla diagonale
principale, cioè `matrice[i][i]` per ogni `i`.

### Esempio

```python
somma_diagonale([[1, 2], [3, 4]]) == 5
```

## Complessità

La soluzione deve essere **O(n)** nel tempo e usare **O(1)** memoria
aggiuntiva, scorrendo solo gli `n` elementi della diagonale. Il test grande usa
una matrice logica 20000 × 20000: scandirla tutta richiede O(n²) tempo e copiarla
richiede troppa memoria.

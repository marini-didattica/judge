---
id: e7f61d41-55df-4bd3-9d87-989921b0113c
title: Ruota la matrice
subtitle: Ruota di 90 gradi in senso orario una matrice quadrata
difficulty: 4
tags: [matrici, liste, indici, funzioni]
time-limit: 2000
memory-limit: 16
mode: function
entry: ruota_matrice
---
Implementa la funzione:

```python
def ruota_matrice(matrice):
    ...
```

La funzione riceve una matrice quadrata `n x n` di interi e deve restituire
una **nuova** matrice ottenuta ruotandola di 90 gradi in senso orario.

La matrice originale non deve essere modificata. Per ogni `i` e `j`:
`risultato[i][j] = matrice[n - 1 - j][i]`.

### Esempio

```python
ruota_matrice([[1, 2], [3, 4]]) == [[3, 1], [4, 2]]
```

## Complessità

La soluzione deve essere **O(n²)** nel tempo e restituire una nuova matrice
`n × n` (spazio **O(n²)** per il risultato, senza modificare l'originale). Il
test grande usa una matrice 800 × 800: un algoritmo più che quadratico va oltre
il limite di tempo.

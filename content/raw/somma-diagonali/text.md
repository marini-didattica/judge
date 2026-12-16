---
id: 1d471a8d-f7aa-4fb3-b759-55d0cd256dc3
title: Somma delle due diagonali
subtitle: Somma la diagonale principale e quella secondaria contando il centro una sola volta
difficulty: 3
tags: [matrici, liste, cicli, funzioni]
time-limit: 2000
memory-limit: 128
mode: function
entry: somma_diagonali
---
Implementa la funzione:

```python
def somma_diagonali(matrice):
    ...
```

La funzione riceve una matrice quadrata `n x n` di interi e deve restituire la
somma di tutti gli elementi che stanno sulla diagonale principale **oppure**
sulla diagonale secondaria.

Se la matrice ha dimensione dispari, l'elemento centrale appartiene a
entrambe le diagonali ma va contato **una sola volta**.

### Esempio

```python
somma_diagonali([[1, 2], [3, 4]]) == 10
somma_diagonali([[1, 2, 3], [4, 5, 6], [7, 8, 9]]) == 25
```

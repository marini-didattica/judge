---
id: b569a644-444a-4aaa-918a-006210845529
title: Somma di righe e colonne
subtitle: Calcola la somma di ogni riga e di ogni colonna di una matrice
difficulty: 3
tags: [matrici, liste, cicli, funzioni]
time-limit: 2000
memory-limit: 128
mode: function
entry: somme_matrice
---
Implementa la funzione:

```python
def somme_matrice(matrice):
    ...
```

La funzione riceve una matrice rettangolare non vuota, rappresentata come
lista di liste di interi, e deve restituire una tupla
`(somme_righe, somme_colonne)` dove `somme_righe` contiene la somma di ogni
riga e `somme_colonne` la somma di ogni colonna.

### Esempio

```python
somme_matrice([[1, 2, 3], [4, 5, 6]]) == ([6, 15], [5, 7, 9])
```

---
id: b569a644-444a-4aaa-918a-006210845529
title: Somma di righe e colonne
subtitle: Calcola la somma di ogni riga e di ogni colonna di una matrice
difficulty: 3
tags: [matrici, liste, cicli, funzioni]
time-limit: 2000
memory-limit: 16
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

## Complessità

La soluzione deve essere **O(righe · colonne)** nel tempo e usare solo
**O(righe + colonne)** memoria aggiuntiva (le due liste restituite). Il test
grande usa una matrice logica 1500 × 1500: creare una trasposta completa
(1500 × 1500 elementi) fa fallire il test per memoria.

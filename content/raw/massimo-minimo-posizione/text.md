---
id: 5015fc69-ec40-4094-bf18-c167fdb71ec2
title: Massimo, minimo e posizione
subtitle: Trova massimo, minimo e la prima posizione del massimo
difficulty: 1
tags: [liste, cicli, funzioni]
time-limit: 2000
memory-limit: 128
mode: function
entry: massimo_minimo_posizione
---
Implementa la funzione:

```python
def massimo_minimo_posizione(numeri):
    ...
```

La funzione riceve una lista **non vuota** di interi e deve restituire la tupla
`(massimo, minimo, posizione_massimo)`, dove `posizione_massimo` è l'indice
della **prima** occorrenza del valore massimo.

### Esempio

```python
massimo_minimo_posizione([3, 1, 4, 4, 2]) == (4, 1, 2)
massimo_minimo_posizione([7]) == (7, 7, 0)
```

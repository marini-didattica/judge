---
id: 3bf54e72-1557-41f7-bb17-8351e0d371f0
title: Ricerca lineare
subtitle: Trova l'indice della prima occorrenza di un valore
difficulty: 2
tags: [liste, ricerca, funzioni]
time-limit: 2000
memory-limit: 128
mode: function
entry: trova_indice
---

Implementa la funzione:

```python
def trova_indice(numeri, cercato):
    ...
```

La funzione riceve una lista di interi (anche vuota) e un valore `cercato`.
Deve restituire l'indice della **prima occorrenza** di `cercato`, oppure `-1` se
il valore non compare.

## Esempi

```python
trova_indice([4, 2, 9, 1], 9) == 2
trova_indice([4, 2, 9, 1], 7) == -1
trova_indice([1, 2, 2, 3], 2) == 1
```

Altri casi limite:

```python
trova_indice([], 5) == -1
trova_indice([5], 5) == 0
trova_indice([1, 2, 3], 3) == 2
```

## Avvertenze

- Non usare `.index()` né l'operatore `in`: cerca con un ciclo e un indice.
- Restituisci la **prima** occorrenza: appena trovi il valore, fermati.
- Se la lista è vuota o il valore non c'è, restituisci `-1`.
- Restituisci un intero; non stampare nulla.

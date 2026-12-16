---
id: 0130695d-05fe-407d-a9b3-8273bece27ae
title: Tutte le posizioni di un valore
subtitle: Trova ogni posizione in cui compare un numero
difficulty: 2
tags: [python-idiomatico, liste, funzioni]
time-limit: 2000
memory-limit: 16
mode: function
entry: posizioni_di
---

Implementa la funzione:

```python
def posizioni_di(numeri, cercato):
    ...
```

La funzione riceve una lista di numeri interi, anche vuota, e un numero
`cercato`. Deve restituire una lista con **tutte le posizioni** in cui compare
`cercato`, in ordine crescente.

Se `cercato` non compare, la funzione restituisce una lista vuota. Se compare
più volte, ogni posizione viene inserita una sola volta.

## Esempi

```python
posizioni_di([5, 10, 15, 10, 20, 10], 10) == [1, 3, 5]
posizioni_di([1, 2, 3], 9) == []
posizioni_di([7, 7, 7], 7) == [0, 1, 2]
posizioni_di([5], 5) == [0]
```

Altri casi limite:

```python
posizioni_di([], 5) == []
posizioni_di([5], 4) == []
posizioni_di([-1, 0, -1, 0], -1) == [0, 2]
```

## Vincoli

- La lista può essere vuota.
- I valori sono numeri interi, anche negativi.
- Restituisci una lista di interi; non stampare nulla.
- Non modificare la lista ricevuta.

## Complessità

La soluzione deve essere **O(n)** nel tempo e usare solo la memoria necessaria
per la lista restituita (oltre a quella, **O(1)**). Il test grande (800.000
elementi) ha un limite di memoria stretto: non copiare né ordinare la lista.

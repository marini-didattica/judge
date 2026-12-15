---
id: cc99e80b-6e14-4807-9086-12e768c3a115
title: Primo, ultimo e centrale
subtitle: Costruisci una lista con il primo, l'ultimo e l'elemento centrale
difficulty: 1
tags: [liste, funzioni]
time-limit: 2000
memory-limit: 128
mode: function
entry: estremi_e_centro
---

Implementa la funzione:

```python
def estremi_e_centro(lista):
    ...
```

La funzione riceve una lista **non vuota** di interi e deve restituire una
**nuova lista** di tre elementi, nell'ordine:

1. il primo elemento della lista;
2. l'ultimo elemento;
3. l'elemento centrale.

L'elemento centrale è quello all'indice `len(lista) // 2` (divisione intera).
Per una lista con un numero pari di elementi si prende quindi l'elemento a
destra dei due centrali, come nella lezione.

## Esempi

```python
estremi_e_centro([10, 20, 30, 40, 50]) == [10, 50, 30]
estremi_e_centro([1, 2, 3, 4]) == [1, 4, 3]
estremi_e_centro([7]) == [7, 7, 7]
```

Altri casi limite:

```python
estremi_e_centro([1, 2]) == [1, 2, 2]
estremi_e_centro([-5, -1, -3]) == [-5, -3, -1]
```

## Avvertenze

- Restituisci il risultato con `return`; non stampare nulla.
- Non modificare la lista ricevuta: costruisci una nuova lista.
- L'ultimo indice è `len(lista) - 1`; puoi anche usare `lista[-1]`.
- Con un solo elemento, primo, ultimo e centrale coincidono.

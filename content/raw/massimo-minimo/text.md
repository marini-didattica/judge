---
id: 8c3549ab-f644-47ea-b22f-d01a3c72432a
title: Massimo e minimo
subtitle: Trova il valore più grande e il più piccolo di una lista
difficulty: 2
tags: [liste, funzioni]
time-limit: 2000
memory-limit: 16
mode: function
entry: massimo_e_minimo
---

Implementa la funzione:

```python
def massimo_e_minimo(numeri):
    ...
```

La funzione riceve una lista **non vuota** di interi e deve restituire una tupla
`(massimo, minimo)` con il valore più grande e il valore più piccolo.

## Esempi

```python
massimo_e_minimo([4, 2, 9, 1, 7]) == (9, 1)
massimo_e_minimo([-10, -3, -7]) == (-3, -10)
massimo_e_minimo([5, 5, 5]) == (5, 5)
```

Altri casi limite:

```python
massimo_e_minimo([42]) == (42, 42)
massimo_e_minimo([0, -1, 1]) == (1, -1)
```

## Avvertenze

- Non usare `max()`, `min()`, `sorted()` né `.sort()`: scorri la lista una sola volta.
- Inizializza massimo e minimo con il **primo elemento** (`numeri[0]`), non con
  `0`: così il codice funziona anche con liste di soli numeri negativi.
- Restituisci una tupla `(massimo, minimo)`; non stampare nulla.

## Complessità

La soluzione deve scorrere la lista una sola volta: **O(n)** tempo e **O(1)**
memoria aggiuntiva. Il test grande (800.000 elementi) ha un limite di memoria
stretto: creare una copia della lista o ordinarla fa fallire il test.

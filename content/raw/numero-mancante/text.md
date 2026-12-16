---
id: c309f64a-e48b-4933-a99a-c4c7d4a05ddf
title: Il numero mancante
subtitle: Trova il numero mancante in una sequenza da 1 a n
difficulty: 3
tags: [liste, algoritmi, funzioni]
time-limit: 2000
memory-limit: 128
mode: function
entry: numero_mancante
---
Implementa la funzione:

```python
def numero_mancante(numeri, n):
    ...
```

La funzione riceve una lista di `n - 1` numeri interi **distinti** compresi tra
`1` e `n` e deve restituire l'unico numero mancante.

### Esempio

```python
numero_mancante([1, 2, 4, 5], 5) == 3
numero_mancante([], 1) == 1
```

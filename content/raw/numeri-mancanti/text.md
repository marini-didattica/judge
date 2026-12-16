---
id: 01117ac7-267c-4412-b58e-4706ec9ed9ae
title: I numeri mancanti
subtitle: Trova i due numeri mancanti in una sequenza da 1 a n
difficulty: 4
tags: [liste, algoritmi, funzioni]
time-limit: 2000
memory-limit: 128
mode: function
entry: numeri_mancanti
---
Implementa la funzione:

```python
def numeri_mancanti(numeri, n):
    ...
```

La funzione riceve una lista di `n - 2` numeri interi **distinti** compresi tra
`1` e `n` e deve restituire la lista ordinata dei due numeri mancanti.

### Esempio

```python
numeri_mancanti([1, 4], 4) == [2, 3]
numeri_mancanti([], 2) == [1, 2]
```

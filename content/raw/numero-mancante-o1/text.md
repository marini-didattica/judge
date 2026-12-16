---
id: bdc8e14e-b490-4a34-9871-f88b823416b8
title: Il numero mancante — O(1) spazio
subtitle: Trova il numero mancante da 1 a n usando memoria costante
difficulty: 4
tags: [liste, algoritmi, spazio-costante, funzioni]
time-limit: 4000
memory-limit: 16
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

**Vincolo:** la soluzione deve usare **spazio aggiuntivo O(1)**: non puoi
creare una lista di conteggio o un'altra lista proporzionale a `n`.
L'idea classica è usare la formula `n * (n + 1) // 2 - somma(numeri)` (o una
somma calcolata con un ciclo).

I test sono divisi in due subtask:
- una piccola subtask di casi base;
- una subtask grande con limite di memoria stretto, che fallisce se allochi
  una seconda lista di lunghezza `n`.

La soluzione con lista di supporto può comunque ottenere i punti della
piccola subtask.

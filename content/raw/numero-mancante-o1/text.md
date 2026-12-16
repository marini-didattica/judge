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

**Vincolo:** la soluzione deve essere **O(n)** nel tempo e usare **spazio
aggiuntivo O(1)**: non puoi creare una lista di conteggio o un'altra lista
proporzionale a `n`. L'idea classica è usare la formula
`n * (n + 1) // 2 - somma(numeri)` (o una somma calcolata con un ciclo).
Il correttore rifiuta anche `sorted()` e `.sort()`: non puoi ordinare la lista.

I test sono divisi in 4 subtask: due casi base e due casi grandi con limite di
memoria stretto, che falliscono se allochi una seconda lista di lunghezza `n`.

La soluzione con lista di supporto supera i due casi base e ottiene 2 punti
sui 4 subtotali, ma fallisce i casi grandi.

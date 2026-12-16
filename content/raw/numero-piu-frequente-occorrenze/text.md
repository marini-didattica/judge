---
id: 406d2d49-4fcd-48e2-a8c3-3850ac97092c
title: Numero più frequente e occorrenze
subtitle: Trova il valore più frequente e quante volte compare
difficulty: 3
tags: [liste, conteggio, algoritmi, funzioni]
time-limit: 2000
memory-limit: 16
mode: function
entry: numero_piu_frequente
---
Implementa la funzione:

```python
def numero_piu_frequente(numeri):
    ...
```

La funzione riceve una lista **non vuota** di interi. Ogni valore è compreso
tra `1` e `len(numeri)`: puoi usare una lista di conteggio di dimensione
`len(numeri) + 1`.

Deve restituire la tupla `(valore, occorrenze)` del valore più frequente. In
caso di parità di frequenza, restituisci il valore più piccolo.

### Esempio

```python
numero_piu_frequente([1, 2, 2, 3, 3]) == (2, 2)
numero_piu_frequente([3, 1, 3, 1, 2]) == (1, 2)
```

## Complessità

La soluzione deve essere **O(n)** nel tempo e usare **O(n)** memoria per la
lista di conteggio. Non usare dizionari, insiemi o ordinamenti: il correttore
rifiuta `sorted()`, `.sort()`, `dict`, `set` e `Counter`. Il test grande
(400.000 elementi) fa fallire algoritmi quadratici come contare le occorrenze
con `numeri.count()` per ogni valore.

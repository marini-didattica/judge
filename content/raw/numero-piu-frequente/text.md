---
id: c7cdf837-4c50-44c4-ba94-f66e764c5b77
title: Il numero più frequente
subtitle: Trova il valore che compare più volte usando una lista di conteggio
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
tra `1` e `len(numeri)`: questo permette di usare una lista di conteggio di
dimensione `len(numeri) + 1` come se fosse una tabella hash (senza usare
dizionari).

Deve restituire il valore più frequente. In caso di parità di frequenza,
restituisci il **valore più piccolo**.

### Esempio

```python
numero_piu_frequente([1, 2, 2, 3, 3]) == 2
numero_piu_frequente([3, 1, 3, 1, 2]) == 1
```

## Complessità

La soluzione deve essere **O(n)** nel tempo e usare **O(n)** memoria per la
lista di conteggio. Non usare dizionari, insiemi o ordinamenti: il correttore
rifiuta `sorted()`, `.sort()`, `dict`, `set` e `Counter`. Il test grande
(400.000 elementi) fa fallire algoritmi quadratici come contare le occorrenze
con `numeri.count()` per ogni valore.

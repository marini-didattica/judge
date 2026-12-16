---
id: 5407ee6a-39b2-4e7b-ad9c-cf83eb13d6b3
title: Media mobile a k
subtitle: Calcola le medie di tutte le finestre consecutive di lunghezza k in tempo O(n)
difficulty: 3
tags: [liste, finestra, scorrimento, funzioni]
time-limit: 2000
memory-limit: 128
mode: function
entry: media_mobile
---
Implementa la funzione:

```python
def media_mobile(numeri, k):
    ...
```

La funzione riceve una lista di numeri e un intero `1 <= k <= len(numeri)` e
deve restituire la lista delle medie di tutte le finestre consecutive di
lunghezza `k`, nell'ordine da sinistra a destra.

Il numero di elementi del risultato è `len(numeri) - k + 1`.

**Vincolo:** la soluzione deve essere **O(n)** nel numero di elementi della
lista. Il test grande usa una finestra `k` ampia: ricalcolare la somma di ogni
finestra da capo (ad esempio con `somma = sum(numeri[i:i+k])`) va oltre il
limite di tempo; serve una somma scorrevole.

### Esempio

```python
media_mobile([1, 2, 3, 4], 2) == [1.5, 2.5, 3.5]
```

I valori sono confrontati con una tolleranza di `1e-6`.

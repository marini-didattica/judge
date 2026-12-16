---
id: 5407ee6a-39b2-4e7b-ad9c-cf83eb13d6b3
title: Media mobile a k
subtitle: Calcola le medie di tutte le finestre consecutive di lunghezza k in tempo O(n)
difficulty: 3
tags: [liste, finestra, scorrimento, funzioni]
time-limit: 2000
memory-limit: 16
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

**Vincolo:** la soluzione deve essere **O(n)** nel tempo e usare **O(1)**
memoria aggiuntiva oltre alla lista dei risultati. Usa una somma scorrevole:
non ricalcolare ogni finestra da capo e non creare liste di prefissi o copie
della lista (nemmeno `numeri[:k]` per la prima finestra). Il test grande
(800.000 elementi, `k` vicino a `n`) ha un limite di memoria stretto e fa
fallire sia le soluzioni O(nk) sia quelle che allocano O(n) memoria extra.

### Esempio

```python
media_mobile([1, 2, 3, 4], 2) == [1.5, 2.5, 3.5]
```

I valori sono confrontati con una tolleranza di `1e-6`.

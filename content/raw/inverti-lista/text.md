---
id: 15ddddeb-acd7-4984-8452-2a13d1047766
title: Inverti la lista in place
subtitle: Inverti una lista modificandola direttamente, senza memoria aggiuntiva
difficulty: 2
tags: [liste, in-place, due-puntatori, funzioni]
time-limit: 4000
memory-limit: 16
mode: function
entry: inverti
---
Implementa la funzione:

```python
def inverti(lista):
    ...
```

La funzione riceve una lista e deve **modificarla direttamente** (in place)
invertendone l'ordine. Deve restituire `None`.

**Vincoli:**
- non puoi creare una nuova lista (niente slicing `lista[::-1]`, niente
  `list(...)`, niente appoggi proporzionali alla lunghezza);
- non puoi usare il metodo `lista.reverse()`;
- usa uno scambio a due indici (sinistra/destra) con memoria aggiuntiva O(1).

## Complessità

La soluzione deve essere **O(n)** nel tempo e **O(1)** memoria aggiuntiva. Il
correttore rifiuta `reverse()`, lo slicing e le copie della lista.

Il test grande (800.000 elementi) ha un limite di memoria stretto: se allochi
una copia della lista, l'esecuzione termina con memoria esaurita. La lista
originale viene controllata dopo la chiamata.

### Esempio

```python
numeri = [1, 2, 3, 4]
inverti(numeri)
# numeri ora è [4, 3, 2, 1]
```

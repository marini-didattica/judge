---
title: Media mobile
subtitle: Calcola la media di ogni finestra di k elementi
difficulty: 3
tags: [python-idiomatico, liste, numeri, funzioni]
time-limit: 3000
memory-limit: 128
mode: function
entry: medie_mobili
---

Implementa la funzione:

```python
def medie_mobili(t, k):
    ...
```

La funzione riceve una lista di numeri `t` e un intero `k` con
`1 <= k <= len(t)`. Deve restituire una lista con le medie aritmetiche di tutte
le finestre di `k` elementi consecutivi.

Le finestre sono:

- la prima contiene gli elementi dagli indici `0` a `k - 1`;
- la seconda dagli indici `1` a `k`;
- ...
- l'ultima dagli indici `len(t) - k` a `len(t) - 1`.

La lista restituita contiene un valore per ogni finestra, nello stesso ordine.
Ogni media è un numero con la virgola.

## Esempi

```python
medie_mobili([20, 22, 24, 26, 28, 30], 3) == [22.0, 24.0, 26.0, 28.0]
medie_mobili([10, 20], 2) == [15.0]
medie_mobili([5], 1) == [5.0]
```

Altri casi limite:

```python
medie_mobili([1, 2, 3, 4], 1) == [1.0, 2.0, 3.0, 4.0]
medie_mobili([1, 2, 3, 4], 4) == [2.5]
medie_mobili([1, 2, 3, 4], 2) == [1.5, 2.5, 3.5]
medie_mobili([0, 0, 0], 2) == [0.0, 0.0]
```

## Vincoli

- `t` contiene almeno un elemento.
- `1 <= k <= len(t)`.
- I valori di `t` sono numeri interi o con la virgola.
- Restituisci una lista di numeri; non stampare nulla.
- Non modificare la lista ricevuta.

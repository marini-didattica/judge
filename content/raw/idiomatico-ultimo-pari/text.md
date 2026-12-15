---
id: 954ee957-1871-44e6-917d-43c02a5bd13c
title: Ultimo numero pari
subtitle: Trova la posizione dell'ultimo valore pari
difficulty: 2
tags: [python-idiomatico, liste, funzioni]
time-limit: 2000
memory-limit: 128
mode: function
entry: ultimo_pari
---

Implementa la funzione:

```python
def ultimo_pari(numeri):
    ...
```

La funzione riceve una lista di numeri interi, anche vuota. Deve restituire
l'**indice** dell'ultimo elemento pari della lista, oppure `-1` se la lista non
contiene nessun numero pari.

Un numero è pari quando il resto della divisione per `2` è `0`. Lo zero è pari.
I numeri negativi possono essere pari: `-4` è pari, `-3` non lo è.

## Esempi

```python
ultimo_pari([1, 2, 4, 5]) == 2
ultimo_pari([1, 3, 5]) == -1
ultimo_pari([7, 8]) == 1
ultimo_pari([0]) == 0
```

Altri casi limite:

```python
ultimo_pari([]) == -1
ultimo_pari([2, 4, 6]) == 2
ultimo_pari([-3, -2, -1]) == 1
ultimo_pari([1, 2, 3, 4, 5, 6]) == 5
```

## Vincoli

- La lista può essere vuota.
- I valori sono numeri interi, anche negativi.
- Restituisci un intero; non stampare nulla.
- Non modificare la lista ricevuta.

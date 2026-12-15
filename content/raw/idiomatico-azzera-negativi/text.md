---
id: 06874288-9f43-4aa1-933b-b53d37c858bf
title: Azzera i numeri negativi
subtitle: Sostituisci i valori negativi con zero, modificando la lista
difficulty: 2
tags: [python-idiomatico, liste, funzioni]
time-limit: 2000
memory-limit: 128
mode: function
entry: azzera_negativi
---

Implementa la funzione:

```python
def azzera_negativi(numeri):
    ...
```

La funzione riceve una lista di numeri interi, anche vuota. Deve sostituire
ogni numero **strettamente negativo** con `0`.

La modifica deve avvenire **sulla lista ricevuta**: dopo la chiamata, la lista
originale deve contenere gli zeri al posto dei numeri negativi. La funzione
deve inoltre restituire la lista modificata, che è la stessa lista ricevuta.

I numeri positivi e lo zero restano invariati.

## Esempi

```python
azzera_negativi([5, -2, 8, -1, 3]) == [5, 0, 8, 0, 3]
azzera_negativi([-1, -2]) == [0, 0]
azzera_negativi([0, 1]) == [0, 1]
azzera_negativi([]) == []
```

Altri casi limite:

```python
azzera_negativi([-5]) == [0]
azzera_negativi([1, 2, 3]) == [1, 2, 3]
```

## Vincoli

- La lista può essere vuota.
- I valori sono numeri interi, anche negativi.
- Restituisci la lista modificata; non stampare nulla.
- Non creare una lista nuova e lasciare intatta quella ricevuta.

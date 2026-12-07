---
title: Modifica sul posto
---

Per modificare la lista bisogna conoscere sia il valore sia la sua posizione.
Quando il valore è negativo, si scrive `0` nella posizione corrispondente.

```python
def azzera_negativi(numeri):
    for i, valore in enumerate(numeri):
        if valore < 0:
            numeri[i] = 0

    return numeri
```

La funzione restituisce la stessa lista che ha ricevuto: non viene creata una
nuova lista.

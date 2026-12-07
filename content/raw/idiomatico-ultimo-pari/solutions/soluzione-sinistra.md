---
title: Scansione da sinistra
---

Si parte dal primo elemento e si scorre la lista fino alla fine. Ogni volta che
si incontra un numero pari si aggiorna la posizione; alla fine resta l'ultima
posizione trovata.

```python
def ultimo_pari(numeri):
    ultimo = -1
    for i in range(len(numeri)):
        if numeri[i] % 2 == 0:
            ultimo = i
    return ultimo
```

Se non ci sono numeri pari, `ultimo` resta `-1`.

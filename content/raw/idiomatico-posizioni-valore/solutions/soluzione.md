---
title: Tutte le posizioni
---

Si scorre la lista tenendo traccia sia della posizione sia del valore. Ogni
volta che il valore coincide con quello cercato, la posizione viene aggiunta
alla lista dei risultati.

```python
def posizioni_di(numeri, cercato):
    posizioni = []

    for i, valore in enumerate(numeri):
        if valore == cercato:
            posizioni.append(i)

    return posizioni
```

Se il valore non compare, la lista dei risultati resta vuota.

---
title: Scansione con stop anticipato
---

Si scorre la lista e si restituisce l'indice appena si incontra il valore. Se il
ciclo termina senza trovarlo, si restituisce `-1`.

```python
def trova_indice(numeri, cercato):
    for i in range(len(numeri)):
        if numeri[i] == cercato:
            return i
    return -1
```

- Il `return` dentro il ciclo interrompe subito la ricerca.
- Il `return -1` è **fuori** dal ciclo: viene eseguito solo se nessun elemento
  corrisponde.
- Una lista vuota non entra nel ciclo e restituisce subito `-1`.

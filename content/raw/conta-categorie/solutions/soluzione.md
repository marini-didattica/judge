---
title: Tre contatori in una scansione
---

Si tengono tre contatori e si scorre la lista una sola volta, senza copiarla.

```python
def conta_categorie(numeri):
    positivi = 0
    negativi = 0
    zeri = 0

    for numero in numeri:
        if numero > 0:
            positivi += 1
        elif numero < 0:
            negativi += 1
        else:
            zeri += 1

    return (positivi, negativi, zeri)
```

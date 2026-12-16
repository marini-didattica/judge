---
title: Due accumulatori in una scansione
---

Si scorre la lista una volta e si somma ogni numero nel contatore dei pari o in quello dei dispari.

```python
def somma_pari_dispari(numeri):
    pari = 0
    dispari = 0

    for numero in numeri:
        if numero % 2 == 0:
            pari += numero
        else:
            dispari += numero

    return (pari, dispari)
```

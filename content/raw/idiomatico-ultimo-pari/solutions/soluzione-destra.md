---
title: Scansione da destra
---

Si parte dall'ultimo elemento e si torna indietro. Il primo numero pari
incontrato è anche l'ultimo della lista, quindi si può restituire subito il suo
indice.

```python
def ultimo_pari(numeri):
    for i in range(len(numeri) - 1, -1, -1):
        if numeri[i] % 2 == 0:
            return i
    return -1
```

Se la lista è vuota, `range(-1, -1, -1)` è vuoto e la funzione restituisce
`-1`.

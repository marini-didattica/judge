---
title: Due indici che si avvicinano
---

Si confrontano il primo e l'ultimo carattere, poi il secondo e il penultimo, e
così via. Basta un confronto diverso per dire che la stringa non è palindroma.

```python
def e_palindroma(testo):
    sinistra = 0
    destra = len(testo) - 1
    while sinistra < destra:
        if testo[sinistra] != testo[destra]:
            return False
        sinistra = sinistra + 1
        destra = destra - 1
    return True
```

- `sinistra < destra` evita di confrontare un carattere con se stesso.
- Se il ciclo finisce senza differenze, la stringa è palindroma.
- Una stringa vuota o di un solo carattere non entra mai nel ciclo e restituisce
  `True`.

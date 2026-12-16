---
title: Formula di Gauss senza liste di supporto
---

Si parte dalla somma completa `n * (n + 1) // 2` e si sottraggono gli elementi già presenti. Non serve alcuna lista di appoggio.

```python
def numero_mancante(numeri, n):
    mancante = n * (n + 1) // 2
    for numero in numeri:
        mancante -= numero
    return mancante
```

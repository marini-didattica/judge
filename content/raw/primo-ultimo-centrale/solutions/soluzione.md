---
title: Calcolare l'indice centrale
---

Si calcola l'indice centrale con `len(lista) // 2` e si costruisce una nuova
lista con i tre valori.

```python
def estremi_e_centro(lista):
    centrale = len(lista) // 2
    return [lista[0], lista[-1], lista[centrale]]
```

- `lista[-1]` è l'ultimo elemento.
- `len(lista) // 2` per `[1, 2, 3, 4]` vale `2`, quindi il centrale è `3`.
- Con un solo elemento i tre valori sono tutti `lista[0]`.

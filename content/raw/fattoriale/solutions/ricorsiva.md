---
title: Soluzione ricorsiva
---

La definizione matematica si traduce direttamente in una funzione ricorsiva:

```python
def fattoriale(n):
    if n <= 1:
        return 1
    return n * fattoriale(n - 1)
```

Ogni chiamata risolve un problema più piccolo, fino al caso base `n <= 1`.
Per `n = 20` la ricorsione è profonda solo 20 livelli, quindi non c'è alcun
rischio di superare il limite di ricorsione di Python.

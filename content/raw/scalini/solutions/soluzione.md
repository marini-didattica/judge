---
title: Tre variabili per gli ultimi valori
---

I modi per raggiungere il gradino `n` sono la somma dei modi per i tre gradini precedenti. Bastano tre variabili aggiornate a ogni passo.

```python
def scalini(n):
    if n <= 1:
        return 1
    if n == 2:
        return 2

    a = 1
    b = 1
    c = 2
    for _ in range(3, n + 1):
        a, b, c = b, c, a + b + c

    return c
```

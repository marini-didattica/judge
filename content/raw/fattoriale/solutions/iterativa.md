---
title: Soluzione iterativa
---

Partiamo da `1` e moltiplichiamo per tutti gli interi da `2` a `n`:

```python
def fattoriale(n):
    risultato = 1
    for i in range(2, n + 1):
        risultato *= i
    return risultato
```

- Se `n` vale `0` o `1`, il ciclo non viene eseguito e restituiamo `1`.
- `range(2, n + 1)` include `n` e si ferma prima di `n + 1`.
- `risultato *= i` è una scorciatoia per `risultato = risultato * i`.

---
title: Conteggio con 26 contatori
---

Poiché le lettere minuscole sono solo 26, basta una lista fissa di 26
contatori: non serve né un dizionario né una dimensione proporzionale alla
lunghezza delle stringhe.

```python
def sono_anagrammi(a, b):
    if len(a) != len(b):
        return False

    conteggio = [0] * 26
    for c in a:
        conteggio[ord(c) - 97] += 1
    for c in b:
        conteggio[ord(c) - 97] -= 1

    for valore in conteggio:
        if valore != 0:
            return False
    return True
```

- Il controllo di lunghezza scarta subito i casi impossibili.
- Il primo ciclo conta i caratteri di `a`, il secondo sottrae quelli di `b`.
- Se tutti i 26 contatori tornano a zero, le due stringhe hanno le stesse
  frequenze e sono anagrammi.
- Il tempo è `O(len(a) + len(b))` e la memoria aggiuntiva è `O(1)` (26
  contatori, indipendentemente dalla lunghezza delle stringhe).

---
title: Conteggio delle occorrenze
---

Per ogni carattere della prima stringa si conta quante volte compare in `a` e
quante volte compare in `b`. Se i due conteggi sono diversi, non sono anagrammi.

```python
def sono_anagrammi(a, b):
    if len(a) != len(b):
        return False

    for i in range(len(a)):
        conta_a = 0
        conta_b = 0
        for j in range(len(a)):
            if a[j] == a[i]:
                conta_a = conta_a + 1
        for j in range(len(b)):
            if b[j] == a[i]:
                conta_b = conta_b + 1
        if conta_a != conta_b:
            return False

    return True
```

- Il controllo di lunghezza scarta subito i casi impossibili.
- Il ciclo esterno visita ogni carattere di `a`; i due cicli interni contano le
  occorrenze in `a` e in `b`.
- Se tutte le lettere hanno lo stesso numero di occorrenze, le stringhe sono
  anagrammi.

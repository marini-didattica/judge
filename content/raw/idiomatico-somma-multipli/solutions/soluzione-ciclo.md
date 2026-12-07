---
title: Soluzione con un ciclo
---

Si parte da `0` e si aggiunge `3` a ogni giro, fermandosi prima di `n`.

```python
def somma_multipli_di_tre(n):
    somma = 0
    valore = 0
    while valore < n:
        somma = somma + valore
        valore = valore + 3
    return somma
```

Se `n` è minore o uguale a zero, la condizione del `while` è falsa fin
dall'inizio e la funzione restituisce `0`.

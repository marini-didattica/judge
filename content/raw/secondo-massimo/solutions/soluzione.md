---
title: Massimo e secondo massimo in una scansione
---

Si mantengono i due valori distinti più grandi visti finora. I duplicati del massimo non cambiano il secondo massimo.

```python
def secondo_massimo(numeri):
    massimo = numeri[0]
    secondo = None

    for i in range(1, len(numeri)):
        valore = numeri[i]
        if valore > massimo:
            secondo = massimo
            massimo = valore
        elif valore < massimo and (secondo is None or valore > secondo):
            secondo = valore

    return secondo
```

---
title: Controllare il range e poi il voto
---

Prima si esclude il caso fuori scala, poi si distingue sufficiente da
insufficiente.

```python
with open("input.txt") as f:
    voto = int(f.read())

if voto < 0 or voto > 10:
    print("Errore")
elif voto >= 6:
    print("Sufficiente")
else:
    print("Insufficiente")
```

- `voto < 0 or voto > 10` copre entrambi gli estremi fuori scala.
- `elif` viene valutato solo se il primo `if` è falso.
- `0` è insufficiente, `6` e `10` sono sufficienti.

---
title: Trovare il massimo con un ciclo
---

Partiamo dal primo elemento e confrontiamolo con tutti gli altri. Se troviamo
un elemento più grande, aggiorniamo il massimo.

```python
def massimo(numeri):
    risultato = numeri[0]
    for valore in numeri[1:]:
        if valore > risultato:
            risultato = valore
    return risultato
```

- `numeri[0]` è il primo elemento; la lista è garantita non vuota.
- `numeri[1:]` è una fetta con gli elementi dal secondo in poi.
- Se tutti i numeri sono negativi, il massimo iniziale è comunque il primo
  elemento: non usare `0` come valore iniziale.

La soluzione è lineare: guarda ogni elemento una sola volta.

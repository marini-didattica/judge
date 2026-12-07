---
title: Rotazione con due fette
---

Una rotazione a sinistra di `k` posizioni si ottiene prendendo la parte della
lista che va da `k` alla fine e mettendola davanti alla parte iniziale.

```python
def ruota_a_sinistra(numeri, k):
    if len(numeri) == 0:
        return []

    k = k % len(numeri)
    return numeri[k:] + numeri[:k]
```

Il modulo serve quando `k` supera la lunghezza della lista: una rotazione di
`len(numeri)` posizioni riporta la lista allo stato iniziale. Il controllo sulla
lista vuota evita la divisione per zero nel calcolo del modulo.

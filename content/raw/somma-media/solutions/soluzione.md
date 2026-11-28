---
title: Accumulatore e divisione finale
---

Si sommano gli elementi in un accumulatore e si divide alla fine per la
lunghezza della lista.

```python
def somma_e_media(numeri):
    somma = 0
    for i in range(len(numeri)):
        somma = somma + numeri[i]
    media = somma / len(numeri)
    return (somma, media)
```

- `somma` parte da `0` e cresce dentro il ciclo.
- La media si calcola **dopo** il ciclo, quando la somma è completa.
- `12 / 3` restituisce `4.0`, non `4`.

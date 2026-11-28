---
title: Un solo passaggio con due candidati
---

Si parte dal primo elemento come candidato per entrambi i ruoli e si aggiorna
solo quando si trova un valore più grande o più piccolo.

```python
def massimo_e_minimo(numeri):
    massimo = numeri[0]
    minimo = numeri[0]
    for i in range(1, len(numeri)):
        if numeri[i] > massimo:
            massimo = numeri[i]
        if numeri[i] < minimo:
            minimo = numeri[i]
    return (massimo, minimo)
```

- Partire da `numeri[0]` è essenziale con valori tutti negativi.
- I due `if` sono separati: un elemento può essere sia il nuovo massimo sia il
  nuovo minimo (ad esempio in una lista di un solo elemento).
- Il ciclo può partire da `1`, perché `numeri[0]` è già il candidato iniziale.

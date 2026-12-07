---
title: Indice del massimo
---

Si parte dal primo elemento, che è il massimo provvisorio, e lo si confronta con
tutti gli altri. Quando si trova un valore più grande si aggiornano sia il
massimo sia la sua posizione.

```python
def posizione_massimo(voti):
    massimo = voti[0]
    indice = 0

    for i, voto in enumerate(voti):
        if voto > massimo:
            massimo = voto
            indice = i

    return indice
```

Il confronto è `>` e non `>=`: se il massimo compare più volte, la posizione
viene aggiornata solo alla prima occorrenza.

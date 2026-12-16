---
title: Selezione del minimo e scambio in place
---

Per ogni posizione `i` si cerca il minimo nella parte non ordinata e lo si
porta in posizione `i`, scambiandolo direttamente nella lista ricevuta.

```python
def ordina(numeri):
    n = len(numeri)
    for i in range(n):
        indice_minimo = i
        for j in range(i + 1, n):
            if numeri[j] < numeri[indice_minimo]:
                indice_minimo = j
        if indice_minimo != i:
            numeri[i], numeri[indice_minimo] = numeri[indice_minimo], numeri[i]
```

- `indice_minimo` parte da `i` e viene aggiornato quando si trova un valore più
  piccolo.
- Il ciclo interno parte da `i + 1`, perché `numeri[i]` è già il candidato.
- Lo scambio avviene direttamente in `numeri`: nessuna lista aggiuntiva.
- La funzione non restituisce nulla (`None`); la lista ricevuta è già ordinata.
- Il tempo è `O(n²)` e la memoria aggiuntiva è `O(1)`.

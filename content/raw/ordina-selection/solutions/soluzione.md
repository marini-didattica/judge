---
title: Selezione del minimo e scambio
---

Per ogni posizione `i` si cerca il minimo nella parte non ordinata e lo si
porta in posizione `i`.

```python
def ordina(numeri):
    for i in range(len(numeri)):
        indice_minimo = i
        for j in range(i + 1, len(numeri)):
            if numeri[j] < numeri[indice_minimo]:
                indice_minimo = j
        temp = numeri[i]
        numeri[i] = numeri[indice_minimo]
        numeri[indice_minimo] = temp
    return numeri
```

- `indice_minimo` parte da `i` e viene aggiornato quando si trova un valore più
  piccolo.
- Il ciclo interno parte da `i + 1`, perché `numeri[i]` è già il candidato.
- Lo scambio usa `temp`; se `indice_minimo == i` lo scambio è inutile ma
  innocuo.
- Restituire `numeri` alla fine rende la funzione comoda da testare. Puoi anche
  non restituire nulla: il correttore accetta la modifica sul posto.

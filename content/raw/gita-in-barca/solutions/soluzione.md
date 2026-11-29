---
title: Due puntatori dopo l'ordinamento
---

## Idea

Ordiniamo i pesi in modo crescente. Teniamo due indici:

- `i` parte dal peso più leggero;
- `j` parte dal peso più pesante.

A ogni passo consideriamo lo studente più pesante rimasto:

- se può salire insieme al più leggero (`pesi[i] + pesi[j] <= capacita`),
  mettiamo entrambi in una barca e spostiamo entrambi gli indici;
- altrimenti il più pesante non può stare con nessuno (nemmeno con il più
  leggero), quindi sale da solo e spostiamo solo `j`.

## Perché è ottimo

Prendiamo il più pesante. Se in una soluzione ottima condivide la barca con
qualcuno, quel qualcuno non può essere più leggero del più leggero in assoluto:
scambiarlo con il più leggero non peggiora nulla. Se invece è da solo, anche la
nostra scelta lo lascia da solo. Quindi esiste sempre una soluzione ottima che
segue la scelta greedy.

## Codice

```python
def barche(pesi, capacita):
    pesi = sorted(pesi)
    i = 0
    j = len(pesi) - 1
    barche_usate = 0

    while i <= j:
        if i == j:
            barche_usate += 1
            break
        if pesi[i] + pesi[j] <= capacita:
            i += 1
            j -= 1
        else:
            j -= 1
        barche_usate += 1

    return barche_usate
```

## Complessità

L'ordinamento costa `O(n log n)`; il passaggio con i due puntatori costa `O(n)`.
La memoria extra è `O(n)` per la lista ordinata (o `O(1)` se si ordina sul
posto).

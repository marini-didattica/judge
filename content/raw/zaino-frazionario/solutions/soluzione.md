---
title: Ordinare per valore per chilogrammo
---

## Idea

Se una spezia vale `v` euro e pesa `w` kg, ogni kg vale `v / w` euro. Per
massimizzare il valore totale conviene prendere prima le spezie con il rapporto
`v / w` più alto.

Si ordinano quindi gli indici delle spezie per `valori[i] / pesi[i]` in modo
decrescente. Poi si scorrono in quest'ordine:

- se la spezia entra tutta nello spazio rimasto, si prende tutta;
- altrimenti si prende solo la frazione che riempie lo zaino e ci si ferma.

## Perché è ottimo

Supponiamo che una soluzione ottima prenda una quantità di una spezia con
rapporto basso mentre lascia spazio a una spezia con rapporto più alto. Spostare
un po' di peso dalla spezia con rapporto basso a quella con rapporto alto non
cambia il peso totale ma aumenta il valore. Quindi una soluzione ottima prende
sempre prima le spezie con rapporto più alto.

## Codice

```python
def valore_massimo(pesi, valori, capacita):
    indici = list(range(len(pesi)))
    indici.sort(key=lambda i: valori[i] / pesi[i], reverse=True)

    spazio = capacita
    totale = 0.0

    for i in indici:
        if spazio == 0:
            break
        if pesi[i] <= spazio:
            totale += valori[i]
            spazio -= pesi[i]
        else:
            totale += valori[i] * (spazio / pesi[i])
            spazio = 0

    return totale
```

## Complessità

L'ordinamento costa `O(n log n)`; il resto costa `O(n)`. La memoria extra è
`O(n)` per la lista degli indici.

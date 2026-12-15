---
id: 679110b0-cabe-4b08-862d-5e3a19ae7c3e
title: Ci sono duplicati?
subtitle: Stabilisci se un valore compare più di una volta
difficulty: 1
tags: [python-idiomatico, liste, funzioni]
time-limit: 2000
memory-limit: 128
mode: function
entry: ha_duplicati
---

Implementa la funzione:

```python
def ha_duplicati(numeri):
    ...
```

La funzione riceve una lista di numeri interi, anche vuota. Deve restituire
`True` se nella lista esiste almeno un valore che compare **due o più volte**,
`False` altrimenti.

L'ordine degli elementi non conta: due valori uguali sono duplicati anche se
compaiono in posizioni lontane. Numeri diversi non sono duplicati.

## Esempi

```python
ha_duplicati([]) == False
ha_duplicati([1, 2, 3]) == False
ha_duplicati([1, 2, 1]) == True
ha_duplicati([0, 0]) == True
ha_duplicati([-1, 1, -1]) == True
```

Altri casi limite:

```python
ha_duplicati([5]) == False
ha_duplicati([1, 2, 3, 2, 1]) == True
ha_duplicati([10, 20, 30, 40]) == False
```

## Vincoli

- La lista può essere vuota.
- I valori sono numeri interi, anche negativi.
- Restituisci un booleano; non stampare nulla.
- Non modificare la lista ricevuta.

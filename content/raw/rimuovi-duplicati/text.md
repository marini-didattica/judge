---
id: e3a0049d-7ce9-4739-a62b-6ccdc96be66c
title: Rimuovi i duplicati
subtitle: Costruisci una lista senza duplicati mantenendo l'ordine di prima comparsa
difficulty: 2
tags: [liste, ricerca, funzioni]
time-limit: 2000
memory-limit: 128
mode: function
entry: senza_duplicati
---

Implementa la funzione:

```python
def senza_duplicati(numeri):
    ...
```

La funzione riceve una lista di interi (anche vuota) e deve restituire una
**nuova lista** senza duplicati, mantenendo l'ordine di **prima comparsa** degli
elementi.

## Esempi

```python
senza_duplicati([3, 1, 3, 2]) == [3, 1, 2]
senza_duplicati([1, 1, 1]) == [1]
senza_duplicati([5, 4, 3]) == [5, 4, 3]
```

Altri casi limite:

```python
senza_duplicati([]) == []
senza_duplicati([-1, 0, -1, 0, 2]) == [-1, 0, 2]
senza_duplicati([1, 2, 1, 2, 1, 2]) == [1, 2]
```

## Avvertenze

- Non usare `set`, `dict` né l'operatore `in`: l'esercizio serve a costruire la
  ricerca a mano.
- Non modificare la lista ricevuta: costruisci una nuova lista.
- Per ogni elemento, controlla se è già nella lista risultato con un secondo
  ciclo e una variabile booleana `trovato`.
- Restituisci la nuova lista; non stampare nulla.

---
id: a60f52cb-cc4b-4c57-b9c6-17dd63cbbd46
title: Ruota la lista a sinistra
subtitle: Sposta i primi k elementi in fondo
difficulty: 2
tags: [python-idiomatico, liste, funzioni]
time-limit: 2000
memory-limit: 128
mode: function
entry: ruota_a_sinistra
---

Implementa la funzione:

```python
def ruota_a_sinistra(numeri, k):
    ...
```

La funzione riceve una lista di numeri interi e un intero `k` maggiore o uguale
a `0`. Deve restituire una **nuova lista** ottenuta spostando i primi `k`
elementi dalla testa alla coda, senza cambiare l'ordine relativo degli altri
elementi.

Se la lista è vuota, il risultato è una lista vuota. Se `k` è maggiore della
lunghezza della lista, la rotazione riparte dall'inizio: una rotazione di `k`
posizioni produce lo stesso risultato di una rotazione di `k % len(numeri)`
posizioni.

La lista ricevuta non deve essere modificata.

## Esempi

```python
ruota_a_sinistra([1, 2, 3, 4, 5], 1) == [2, 3, 4, 5, 1]
ruota_a_sinistra([1, 2, 3], 3) == [1, 2, 3]
ruota_a_sinistra([1, 2, 3], 4) == [2, 3, 1]
ruota_a_sinistra([], 5) == []
```

Altri casi limite:

```python
ruota_a_sinistra([1, 2], 0) == [1, 2]
ruota_a_sinistra([1], 10) == [1]
ruota_a_sinistra([1, 2, 3, 4], 2) == [3, 4, 1, 2]
ruota_a_sinistra([-1, 0, 1], 1) == [0, 1, -1]
```

## Vincoli

- La lista può essere vuota.
- `k` è un intero maggiore o uguale a `0`.
- I valori sono numeri interi, anche negativi.
- Restituisci una nuova lista; non stampare nulla.
- Non modificare la lista ricevuta.

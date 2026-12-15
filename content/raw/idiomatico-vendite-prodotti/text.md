---
id: a290e231-1dae-46e7-baac-4bc02aa06934
title: Vendite per prodotto
subtitle: Unisci prodotti e vendite, calcola gli incassi e filtra per soglia
difficulty: 3
tags: [python-idiomatico, liste, funzioni]
time-limit: 2000
memory-limit: 128
mode: function
entry: vendite_per_prodotto
---

Implementa la funzione:

```python
def vendite_per_prodotto(prodotti, vendite, soglia):
    ...
```

La funzione riceve tre valori:

- `prodotti`: una lista di terne `[codice, nome, prezzo]`. Ogni codice è unico;
  `prezzo` è un intero che rappresenta il prezzo in centesimi.
- `vendite`: una lista di coppie `[codice, quantita]`. Lo stesso codice può
  comparire più volte, una volta per ogni vendita. Ogni codice presente in
  `vendite` compare anche in `prodotti`.
- `soglia`: un intero che rappresenta l'incasso minimo, in centesimi.

La funzione deve restituire una lista di righe `[codice, nome, quantita_totale,
incasso]`, una per ogni prodotto il cui incasso è **maggiore o uguale** alla
soglia.

Per ogni prodotto:

- `quantita_totale` è la somma delle quantità di tutte le sue vendite;
- `incasso` è `quantita_totale * prezzo`;
- i prodotti senza vendite hanno quantità `0` e incasso `0`.

Le righe devono essere ordinate per `incasso` decrescente e, in caso di parità,
per `codice` crescente.

## Esempi

```python
prodotti = [
    ["p1", "penna", 150],
    ["p2", "quaderno", 300],
    ["p3", "gomma", 80],
]
vendite = [["p1", 10], ["p2", 2], ["p1", 5], ["p3", 0]]
soglia = 500

vendite_per_prodotto(prodotti, vendite, soglia) == [
    ["p1", "penna", 15, 2250],
    ["p2", "quaderno", 2, 600],
]
```

```python
prodotti = [["b", "blu", 10], ["a", "alfa", 20]]
vendite = []
soglia = 0

vendite_per_prodotto(prodotti, vendite, soglia) == [
    ["a", "alfa", 0, 0],
    ["b", "blu", 0, 0],
]
```

## Vincoli

- Le liste possono essere vuote.
- I codici sono unici nella lista dei prodotti.
- Prezzi, quantità e soglia sono interi non negativi.
- Restituisci una lista di righe; non stampare nulla.
- Non modificare le liste ricevute.
- Non usare dizionari né insiemi.

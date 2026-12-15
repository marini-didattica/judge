---
id: 2d8420a7-955d-4155-838e-bcee4ddd800e
title: Stato del magazzino
subtitle: Applica carichi e scarichi e calcola il valore finale delle scorte
difficulty: 3
tags: [python-idiomatico, liste, stringhe, funzioni]
time-limit: 2000
memory-limit: 128
mode: function
entry: stato_magazzino
---

Implementa la funzione:

```python
def stato_magazzino(prodotti, movimenti):
    ...
```

La funzione riceve:

- `prodotti`: una lista di quadruple `[codice, nome, giacenza_iniziale,
  prezzo]`. I codici sono unici; giacenza iniziale e prezzo sono interi non
  negativi.
- `movimenti`: una lista di terne `[codice, tipo, quantita]`.
  - `tipo` vale `"carico"` oppure `"scarico"`;
  - `quantita` è un intero non negativo;
  - ogni codice è presente in `prodotti`;
  - la giacenza non scende mai sotto zero.

La funzione deve restituire una lista di righe `[codice, nome, giacenza_finale,
valore_finale]`, una per **tutti** i prodotti.

Per ogni prodotto:

- `giacenza_finale` è la giacenza iniziale più tutti i carichi meno tutti gli
  scarichi;
- `valore_finale = giacenza_finale * prezzo`.

Le righe devono essere ordinate per `valore_finale` decrescente e, in caso di
parità, per `codice` crescente.

## Esempio

```python
prodotti = [
    ["p1", "penna", 10, 2],
    ["p2", "quaderno", 5, 4],
    ["p3", "gomma", 0, 1],
]
movimenti = [
    ["p1", "carico", 5],
    ["p2", "scarico", 2],
    ["p1", "scarico", 3],
]

stato_magazzino(prodotti, movimenti) == [
    ["p1", "penna", 12, 24],
    ["p2", "quaderno", 3, 12],
    ["p3", "gomma", 0, 0],
]
```

## Vincoli

- Le liste possono essere vuote.
- I codici sono unici nella lista dei prodotti.
- La giacenza non scende mai sotto zero.
- Restituisci una lista di righe; non stampare nulla.
- Non modificare le liste ricevute.
- Non usare dizionari né insiemi.

---
id: 79c2affd-2150-4acb-a8a8-8ebd95a417a8
title: Ritardi in biblioteca
subtitle: Aggrega i prestiti e riepiloga i ritardi di ogni libro
difficulty: 3
tags: [python-idiomatico, liste, stringhe, funzioni]
time-limit: 2000
memory-limit: 128
mode: function
entry: ritardi_biblioteca
---

Implementa la funzione:

```python
def ritardi_biblioteca(libri, prestiti):
    ...
```

La funzione riceve:

- `libri`: una lista di coppie `[codice, titolo]`, con codici unici.
- `prestiti`: una lista di coppie `[codice, giorni_ritardo]`. Lo stesso codice
  può comparire più volte, una volta per ogni prestito. I giorni di ritardo sono
  interi non negativi.

La funzione deve restituire una lista di stringhe, una per ogni libro che ha
almeno un prestito con ritardo **strettamente positivo**. I prestiti con ritardo
`0` non vanno contati.

Ogni stringa deve avere esattamente questo formato:

```text
Titolo (codice): prestiti in ritardo=N, ritardo totale=T, ritardo massimo=M
```

dove:

- `N` è il numero di prestiti con ritardo positivo;
- `T` è la somma dei loro ritardi;
- `M` è il ritardo più grande tra quelli positivi.

Le stringhe devono essere ordinate per ritardo totale decrescente e, in caso di
parità, per codice crescente. I libri senza ritardi positivi non compaiono.

## Esempio

```python
libri = [["l1", "Uno"], ["l2", "Due"], ["l3", "Tre"]]
prestiti = [["l1", 3], ["l2", 0], ["l1", 4], ["l1", 0], ["l2", 2]]

ritardi_biblioteca(libri, prestiti) == [
    "Uno (l1): prestiti in ritardo=2, ritardo totale=7, ritardo massimo=4",
    "Due (l2): prestiti in ritardo=1, ritardo totale=2, ritardo massimo=2",
]
```

## Vincoli

- Le liste possono essere vuote.
- I codici sono unici nella lista dei libri.
- I giorni di ritardo sono interi non negativi.
- Restituisci una lista di stringhe; non stampare nulla.
- Non modificare le liste ricevute.
- Non usare dizionari né insiemi.

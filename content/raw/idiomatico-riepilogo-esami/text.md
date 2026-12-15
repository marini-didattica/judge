---
id: 339e027a-9f7f-415e-b8be-bd0118f145f8
title: Riepilogo esami
subtitle: Calcola media pesata e crediti degli esami superati
difficulty: 4
tags: [python-idiomatico, liste, funzioni]
time-limit: 2000
memory-limit: 128
mode: function
entry: riepilogo_esami
---

Implementa la funzione:

```python
def riepilogo_esami(corsi, esami):
    ...
```

La funzione riceve:

- `corsi`: una lista di terne `[codice, nome, crediti]`, con codici unici e
  crediti interi positivi.
- `esami`: una lista di coppie `[codice, voto]`. Ogni corso compare al massimo
  una volta. I voti sono interi da `0` a `30`.

Un esame è superato se il voto è **maggiore o uguale a 18**.

La funzione deve restituire una tupla con tre elementi:

1. una lista di righe `[codice, nome, voto, crediti, contributo]` per i soli
   esami superati, ordinata per nome del corso crescente e poi per codice;
2. la media pesata dei voti superati, oppure `None` se non ci sono esami
   superati;
3. il totale dei crediti superati.

Per ogni esame superato:

- `contributo = voto * crediti`;
- la media pesata è la somma dei contributi divisa per la somma dei crediti.

## Esempio

```python
corsi = [
    ["m1", "Analisi", 9],
    ["m2", "Fisica", 6],
    ["m3", "Chimica", 6],
]
esami = [["m1", 24], ["m2", 18], ["m3", 15]]

riepilogo_esami(corsi, esami) == (
    [
        ["m1", "Analisi", 24, 9, 216],
        ["m2", "Fisica", 18, 6, 108],
    ],
    21.6,
    15,
)
```

## Vincoli

- Le liste possono essere vuote.
- I corsi senza esame vengono ignorati.
- Gli esami con voto minore di `18` non entrano nel riepilogo.
- Restituisci una tupla; non stampare nulla.
- Non modificare le liste ricevute.
- Non usare dizionari né insiemi.

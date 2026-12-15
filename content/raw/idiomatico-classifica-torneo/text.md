---
id: 2b2ece4b-f706-40e6-b24a-dd21312cdc3b
title: Classifica del torneo
subtitle: Calcola punti e statistiche di ogni squadra a partire dai risultati
difficulty: 3
tags: [python-idiomatico, liste, funzioni]
time-limit: 2000
memory-limit: 128
mode: function
entry: classifica_torneo
---

Implementa la funzione:

```python
def classifica_torneo(squadre, partite):
    ...
```

La funzione riceve:

- `squadre`: una lista di nomi di squadra, tutti diversi.
- `partite`: una lista di risultati nella forma `[squadra1, gol1, squadra2,
  gol2]`. I nomi delle squadre sono sempre presenti in `squadre`; i gol sono
  interi non negativi.

La funzione deve restituire una lista di righe `[nome, punti, gol_fatti,
gol_subiti, differenza_reti]`, una per **tutte** le squadre, anche quelle che
non hanno giocato nessuna partita.

Regole:

- una vittoria vale `3` punti;
- un pareggio vale `1` punto;
- una sconfitta vale `0` punti;
- `gol_fatti` e `gol_subiti` sono la somma dei gol segnati e subiti;
- `differenza_reti = gol_fatti - gol_subiti`.

Le righe devono essere ordinate per:

1. punti decrescenti;
2. differenza reti decrescente;
3. gol fatti decrescenti;
4. nome crescente.

## Esempio

```python
squadre = ["rossi", "blu", "verdi"]
partite = [
    ["rossi", 2, "blu", 1],
    ["verdi", 0, "blu", 0],
]

classifica_torneo(squadre, partite) == [
    ["rossi", 3, 2, 1, 1],
    ["verdi", 1, 0, 0, 0],
    ["blu", 1, 1, 2, -1],
]
```

## Vincoli

- Le liste possono essere vuote.
- I nomi delle squadre sono unici.
- Ogni partita contiene due squadre diverse.
- I gol sono interi non negativi.
- Restituisci una lista di righe; non stampare nulla.
- Non modificare le liste ricevute.
- Non usare dizionari né insiemi.

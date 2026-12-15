---
id: 1424b0c5-a441-4da5-87e9-a0e3df1fe597
title: Classifica di gara
subtitle: Somma i tempi dei passaggi e calcola il distacco dal vincitore
difficulty: 3
tags: [python-idiomatico, liste, funzioni]
time-limit: 2000
memory-limit: 128
mode: function
entry: classifica_gara
---

Implementa la funzione:

```python
def classifica_gara(atleti, passaggi):
    ...
```

La funzione riceve:

- `atleti`: una lista di coppie `[pettorale, nome]`, con pettorali unici.
- `passaggi`: una lista di coppie `[pettorale, secondi]`. Lo stesso atleta può
  comparire più volte, una volta per ogni passaggio. Ogni atleta ha almeno un
  passaggio; i secondi sono interi positivi.

La funzione deve restituire una lista di righe `[nome, pettorale, tempo_totale,
distacco]`, una per ogni atleta.

- `tempo_totale` è la somma dei secondi di tutti i passaggi dell'atleta.
- `distacco` è la differenza tra il tempo totale dell'atleta e il tempo totale
  del vincitore.
- Il vincitore ha distacco `0`.
- In caso di parità di tempo, entrambi gli atleti hanno distacco `0`.

Le righe devono essere ordinate per tempo totale crescente e, in caso di
parità, per pettorale crescente.

## Esempio

```python
atleti = [[7, "ada"], [3, "bruno"], [5, "carla"]]
passaggi = [[7, 30], [7, 35], [3, 40], [5, 32], [5, 31]]

classifica_gara(atleti, passaggi) == [
    ["bruno", 3, 40, 0],
    ["carla", 5, 63, 23],
    ["ada", 7, 65, 25],
]
```

## Vincoli

- Le liste possono essere vuote.
- I pettorali sono unici.
- Ogni atleta ha almeno un passaggio.
- I secondi sono interi positivi.
- Restituisci una lista di righe; non stampare nulla.
- Non modificare le liste ricevute.
- Non usare dizionari né insiemi.

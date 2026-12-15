---
id: 467c52f6-9b9c-452b-b784-c1f47a4779ce
title: Registro presenze
subtitle: Calcola le percentuali di presenza e segnala chi è sotto soglia
difficulty: 3
tags: [python-idiomatico, liste, stringhe, funzioni]
time-limit: 2000
memory-limit: 128
mode: function
entry: registro_presenze
---

Implementa la funzione:

```python
def registro_presenze(studenti, presenze, soglia):
    ...
```

La funzione riceve:

- `studenti`: una lista di coppie `[matricola, nome]`, con matricole uniche.
- `presenze`: una lista di coppie `[matricola, stato]`. Lo stesso studente può
  comparire più volte, una volta per ogni registrazione. `stato` vale `"P"` per
  presenza e `"A"` per assenza. Ogni matricola compare almeno una volta.
- `soglia`: un intero tra `0` e `100`, che rappresenta una percentuale minima.

La funzione deve restituire una lista di stringhe per gli studenti con
percentuale di presenza **strettamente inferiore** alla soglia. Gli studenti
con percentuale uguale o superiore alla soglia non compaiono.

Ogni stringa deve avere esattamente questo formato:

```text
nome (matricola): presenti/totali = percentuale%
```

dove la percentuale ha **una cifra decimale**.

Le stringhe devono essere ordinate per percentuale crescente, poi per nome
crescente e infine per matricola crescente.

## Esempio

```python
studenti = [[1, "ada"], [2, "bruno"], [3, "carla"]]
presenze = [
    [1, "P"], [1, "A"], [1, "P"],
    [2, "A"], [2, "A"],
    [3, "P"], [3, "P"],
]
soglia = 70

registro_presenze(studenti, presenze, soglia) == [
    "bruno (2): 0/2 = 0.0%",
    "ada (1): 2/3 = 66.7%",
]
```

## Vincoli

- Le liste possono essere vuote.
- Le matricole sono uniche.
- Ogni matricola compare almeno una volta in `presenze`.
- `stato` vale solo `"P"` o `"A"`.
- Restituisci una lista di stringhe; non stampare nulla.
- Non modificare le liste ricevute.
- Non usare dizionari né insiemi.

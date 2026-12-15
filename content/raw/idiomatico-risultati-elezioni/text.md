---
id: 17711bcd-7c4c-4137-be47-9edb44f934d0
title: Risultati elettorali
subtitle: Aggrega i voti per candidato e calcola le percentuali
difficulty: 3
tags: [python-idiomatico, liste, stringhe, funzioni]
time-limit: 2000
memory-limit: 128
mode: function
entry: risultati_elezioni
---

Implementa la funzione:

```python
def risultati_elezioni(candidati, voti):
    ...
```

La funzione riceve:

- `candidati`: una lista di coppie `[nome, partito]`, con nomi unici.
- `voti`: una lista di coppie `[nome, numero_voti]`. Lo stesso candidato può
  comparire più volte, ad esempio una volta per sezione. I voti sono interi non
  negativi.

La funzione deve restituire una lista di righe `[nome, partito, voti_totali,
percentuale]`, una per **tutti** i candidati.

- `voti_totali` è la somma di tutti i voti del candidato.
- `percentuale` è una stringa con esattamente due cifre decimali e il simbolo
  `%`, ad esempio `"35.00%"`.
- La percentuale si calcola sul totale dei voti di tutti i candidati.
- Se il totale dei voti è `0`, ogni percentuale è `"0.00%"`.

Le righe devono essere ordinate per voti totali decrescenti e, in caso di
parità, per nome crescente.

## Esempio

```python
candidati = [
    ["ada", "rossi"],
    ["bruno", "blu"],
    ["carla", "rossi"],
]
voti = [["ada", 30], ["bruno", 20], ["ada", 5], ["carla", 45]]

risultati_elezioni(candidati, voti) == [
    ["carla", "rossi", 45, "45.00%"],
    ["ada", "rossi", 35, "35.00%"],
    ["bruno", "blu", 20, "20.00%"],
]
```

## Vincoli

- Le liste possono essere vuote.
- I nomi dei candidati sono unici.
- I voti sono interi non negativi.
- Restituisci una lista di righe; non stampare nulla.
- Non modificare le liste ricevute.
- Non usare dizionari né insiemi.

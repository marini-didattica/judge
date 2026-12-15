---
id: ac60aa51-32bd-4a5e-a98d-a4527acd9ccf
title: Spese di gruppo
subtitle: Dividi le spese e calcola il saldo di ogni partecipante
difficulty: 4
tags: [python-idiomatico, liste, stringhe, funzioni]
time-limit: 2000
memory-limit: 128
mode: function
entry: spese_di_gruppo
---

Implementa la funzione:

```python
def spese_di_gruppo(partecipanti, spese):
    ...
```

La funzione riceve:

- `partecipanti`: una lista di nomi, tutti diversi.
- `spese`: una lista di terne `[pagante, importo, coinvolti]`.
  - `pagante` è il nome di chi ha pagato;
  - `importo` è un intero in centesimi;
  - `coinvolti` è la lista dei nomi delle persone per cui è stata fatta la
    spesa. Non contiene duplicati e non è mai vuota.

Tutti i nomi sono presenti in `partecipanti`. L'importo è sempre divisibile per
il numero di persone coinvolte.

La funzione deve restituire una lista di righe `[nome, saldo]`, una per ogni
partecipante, ordinata per nome crescente.

Per ogni spesa:

- il pagante riceve l'intero importo;
- ogni persona coinvolta paga la propria quota, cioè `importo / len(coinvolti)`.

Un saldo positivo indica che la persona deve ricevere denaro; un saldo negativo
indica che deve dare denaro. La somma di tutti i saldi è sempre `0`.

## Esempio

```python
partecipanti = ["ada", "bruno", "carla"]
spese = [
    ["ada", 30, ["ada", "bruno", "carla"]],
    ["bruno", 12, ["bruno", "carla"]],
]

spese_di_gruppo(partecipanti, spese) == [
    ["ada", 20],
    ["bruno", -4],
    ["carla", -16],
]
```

## Vincoli

- Le liste possono essere vuote.
- `coinvolti` non contiene duplicati e non è mai vuota.
- L'importo è divisibile per il numero di persone coinvolte.
- Il pagante può non essere tra i coinvolti.
- Restituisci una lista di righe; non stampare nulla.
- Non modificare le liste ricevute.
- Non usare dizionari né insiemi.

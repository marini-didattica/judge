---
id: cafdbbb6-0990-4742-83ba-c63721d7d25f
title: Elenco numerato
subtitle: Ordina e numera i nomi da 1
difficulty: 2
tags: [python-idiomatico, stringhe, liste, funzioni]
time-limit: 2000
memory-limit: 128
mode: function
entry: elenco_numerato
---

Implementa la funzione:

```python
def elenco_numerato(nomi):
    ...
```

La funzione riceve una lista di nomi, anche vuota. Ogni nome è una stringa
composta solo da lettere minuscole.

Deve restituire una **lista di stringhe** in cui i nomi compaiono in ordine
alfabetico, ognuno preceduto dal proprio numero d'ordine. Il numero parte da
`1`, è separato dal nome da un singolo spazio e non ha zeri iniziali.

La lista ricevuta non deve essere modificata.

## Esempi

```python
elenco_numerato(["sara", "ada", "luca", "marta"]) == [
    "1 ada",
    "2 luca",
    "3 marta",
    "4 sara",
]
elenco_numerato([]) == []
```

Altri casi limite:

```python
elenco_numerato(["ada", "ada"]) == ["1 ada", "2 ada"]
elenco_numerato(["zoe"]) == ["1 zoe"]
elenco_numerato(["marta", "ada", "luca"]) == ["1 ada", "2 luca", "3 marta"]
```

## Vincoli

- La lista può essere vuota.
- I nomi contengono solo lettere minuscole.
- Restituisci una lista di stringhe; non stampare nulla.
- Non modificare la lista ricevuta.

---
id: 3d853c79-4d67-4643-b2ca-8e70c0a538b6
title: Massimo di una lista
subtitle: Trova il valore più grande in una lista di interi
difficulty: 1
tags: [liste, cicli, funzioni]
time-limit: 2000
memory-limit: 128
mode: function
entry: massimo
---

Implementa la funzione:

```python
def massimo(numeri):
    ...
```

La funzione riceve una lista **non vuota** di numeri interi e deve restituire
il valore più grande. Non devi stampare nulla.

## Esempi

```python
massimo([3, 1, 4, 1, 5]) == 5
massimo([-10, -3, -7]) == -3
massimo([42]) == 42
```

## Attenzione

- La lista può contenere numeri negativi.
- Una lista con un solo elemento ha quel valore come massimo.
- Esistono due test in un subtask separato con liste più grandi: assicurati che
  la soluzione scorra la lista una volta sola.

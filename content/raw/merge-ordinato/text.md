---
id: ed59da7a-95d7-4e2f-bd37-735981d70067
title: Unisci due liste ordinate
subtitle: Fondi due liste crescenti in una sola lista ordinata
difficulty: 2
tags: [liste, ordinamento, funzioni]
time-limit: 2000
memory-limit: 128
mode: function
entry: unisci_ordinate
---

Implementa la funzione:

```python
def unisci_ordinate(a, b):
    ...
```

La funzione riceve due liste di interi ordinate in modo **non decrescente**
(ogni elemento è maggiore o uguale al precedente) e deve restituire una **nuova
lista** ordinata che contenga tutti gli elementi di entrambe.

Le liste possono essere vuote e possono contenere duplicati. Ogni elemento va
letto **una sola volta**: non è consentito concatenare le liste e poi ordinarle.

## Esempi

```python
unisci_ordinate([1, 3, 5], [2, 4, 6]) == [1, 2, 3, 4, 5, 6]
unisci_ordinate([1, 2, 2], [2, 3]) == [1, 2, 2, 2, 3]
unisci_ordinate([], [1, 2]) == [1, 2]
```

Altri casi limite:

```python
unisci_ordinate([1, 2], []) == [1, 2]
unisci_ordinate([], []) == []
unisci_ordinate([1, 4, 7], [2, 3, 8, 9]) == [1, 2, 3, 4, 7, 8, 9]
```

## Avvertenze

- Non usare `sorted()`, `.sort()` né la concatenazione seguita da ordinamento.
- Usa due indici, uno per lista: a ogni passo copia il minore dei due elementi e
  avanza **solo** l'indice della lista da cui hai copiato.
- Quando una lista è esaurita, copia gli elementi rimasti dell'altra.
- Non modificare le liste ricevute; restituisci una nuova lista e non stampare
  nulla.

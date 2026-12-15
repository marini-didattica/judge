---
id: da5a15f6-5232-4908-89a4-79f9f6d727dc
title: Somma e media di una lista
subtitle: Calcola somma e media senza usare sum()
difficulty: 1
tags: [liste, cicli, funzioni]
time-limit: 2000
memory-limit: 128
mode: function
entry: somma_e_media
---

Implementa la funzione:

```python
def somma_e_media(numeri):
    ...
```

La funzione riceve una lista **non vuota** di numeri (interi o con la virgola) e
deve restituire una tupla `(somma, media)`:

- `somma` è la somma di tutti gli elementi;
- `media` è `somma / len(numeri)`, quindi un numero con la virgola.

## Esempi

```python
somma_e_media([2, 4, 6]) == (12, 4.0)
somma_e_media([1, 2]) == (3, 1.5)
somma_e_media([-3, 0, 3]) == (0, 0.0)
```

Altri casi limite:

```python
somma_e_media([5]) == (5, 5.0)
somma_e_media([0.5, 1.5]) == (2.0, 1.0)
```

## Avvertenze

- Non usare `sum()`, `statistics.mean()` né altre funzioni che calcolano la
  somma o la media.
- Accumula la somma in una variabile creata **prima** del ciclo.
- Usa `/` per la media: `12 / 3` vale `4.0`. `//` restituirebbe un intero e non
  va bene.
- Restituisci una tupla `(somma, media)`; non stampare nulla.
- Per questo problema il correttore accetta una piccola tolleranza sui numeri
  con la virgola.

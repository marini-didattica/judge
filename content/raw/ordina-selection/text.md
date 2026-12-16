---
id: af817a9e-900f-44a2-aa28-4a34be5c20fe
title: Selection sort
subtitle: Ordina una lista di interi con l'algoritmo di selezione
difficulty: 2
tags: [liste, ordinamento, funzioni]
time-limit: 2000
memory-limit: 16
mode: function
entry: ordina
---

Implementa la funzione:

```python
def ordina(numeri):
    ...
```

La funzione riceve una lista di interi (anche vuota) e deve ordinarne gli
elementi in modo **crescente** usando il **selection sort**: a ogni passo cerca
il minimo della parte non ancora ordinata e lo scambia con il primo elemento di
quella parte.

La funzione deve modificare la lista **sul posto** e restituire `None` (è
accettato anche restituire la stessa lista ricevuta). Non costruire una nuova
lista.

**Complessità:** il selection sort impiega **O(n²)** confronti nel caso peggiore
e usa **O(1)** memoria aggiuntiva. I test grandi contengono liste fino a 4000
elementi e fanno fallire algoritmi più che quadratici, copie della lista o
l'uso di ordinamenti già pronti.

## Esempi

```python
numeri = [5, 3, 8, 1, 9]
ordina(numeri)
numeri == [1, 3, 5, 8, 9]

numeri = [1, 2, 3]
ordina(numeri)
numeri == [1, 2, 3]
```

Altri casi limite:

```python
numeri = [3, 3, 1]
ordina(numeri)
numeri == [1, 3, 3]

vuota = []
ordina(vuota)
vuota == []

numeri = [-1, -5, 0, 5, -10]
ordina(numeri)
numeri == [-10, -5, -1, 0, 5]
```

## Avvertenze

- Non usare `sorted()`, `.sort()` né `min()`/`max()`: l'obiettivo è scrivere
  l'algoritmo di selezione.
- Non creare copie della lista (niente slicing, `list(...)` o comprensioni):
  lavora direttamente su `numeri` in memoria O(1).
- Usa due cicli annidati: quello esterno fissa la posizione `i`, quello interno
  cerca l'indice del minimo tra `i` e la fine della lista.
- Dopo il ciclo interno, scambia `numeri[i]` con `numeri[indice_minimo]` usando
  una variabile temporanea.
- Non stampare nulla.

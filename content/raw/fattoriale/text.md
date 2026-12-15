---
id: a278e33b-568c-43be-9777-b2b6c1beb66e
title: Fattoriale
subtitle: Implementa una funzione che calcola n!
difficulty: 2
tags: [funzioni, cicli, ricorsione]
time-limit: 2000
memory-limit: 128
mode: function
entry: fattoriale
---

Il **fattoriale** di un numero intero non negativo `n` si scrive `n!` e vale:

```text
n! = 1 * 2 * 3 * ... * n        (e 0! = 1)
```

Devi implementare la funzione:

```python
def fattoriale(n):
    ...
```

La funzione riceve `n` (un intero, `0 <= n <= 20`) e deve **restituire** `n!`
con `return`. Non devi stampare nulla: il valore di ritorno viene confrontato
con quello atteso.

## Esempi

```python
fattoriale(0) == 1
fattoriale(1) == 1
fattoriale(5) == 120
fattoriale(10) == 3628800
```

## Attenzione

- Usa `return`, non `print`.
- `0!` vale `1`: è un caso da gestire.
- Per `n` fino a 20 il risultato sta tranquillamente in un intero Python.

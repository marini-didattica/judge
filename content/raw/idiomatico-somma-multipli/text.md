---
id: 980712f8-dd47-4199-808e-aaafd5a55012
title: Somma dei multipli di 3
subtitle: Somma i multipli di 3 minori di un limite
difficulty: 1
tags: [python-idiomatico, numeri, funzioni]
time-limit: 2000
memory-limit: 128
mode: function
entry: somma_multipli_di_tre
---

Implementa la funzione:

```python
def somma_multipli_di_tre(n):
    ...
```

La funzione riceve un numero intero `n` e deve restituire la somma di tutti i
multipli di `3` che soddisfano:

```text
0 <= valore < n
```

Lo zero è incluso. Se `n` è minore o uguale a zero, non ci sono valori
nell'intervallo e la somma è `0`.

## Esempi

```python
somma_multipli_di_tre(10) == 18
somma_multipli_di_tre(3) == 0
somma_multipli_di_tre(4) == 3
somma_multipli_di_tre(100) == 1683
```

Altri casi limite:

```python
somma_multipli_di_tre(0) == 0
somma_multipli_di_tre(1) == 0
somma_multipli_di_tre(-5) == 0
somma_multipli_di_tre(1000) == 166833
```

## Vincoli

- `n` è un numero intero.
- Restituisci un intero; non stampare nulla.

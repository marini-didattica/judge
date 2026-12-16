---
id: de41f9aa-eee1-425f-aa34-50160b4386c1
title: La posizione del massimo
subtitle: Trova l'indice della prima occorrenza del valore più grande
difficulty: 2
tags: [python-idiomatico, liste, funzioni]
time-limit: 2000
memory-limit: 16
mode: function
entry: posizione_massimo
---

Implementa la funzione:

```python
def posizione_massimo(voti):
    ...
```

La funzione riceve una lista **non vuota** di numeri interi e deve restituire
l'indice della **prima** occorrenza del valore massimo.

Se il valore massimo compare più volte, va restituita la posizione della prima
copia. I numeri possono essere negativi.

## Esempi

```python
posizione_massimo([6, 9, 7, 8]) == 1
posizione_massimo([5]) == 0
posizione_massimo([3, 9, 9, 2]) == 1
posizione_massimo([-5, -2, -8]) == 1
```

Altri casi limite:

```python
posizione_massimo([10, 10, 10]) == 0
posizione_massimo([0, -1, 0]) == 0
posizione_massimo([1, 2, 3, 4]) == 3
```

## Vincoli

- La lista contiene almeno un elemento.
- I valori sono numeri interi, anche negativi.
- Restituisci un intero; non stampare nulla.
- Non modificare la lista ricevuta.

## Complessità

La soluzione deve essere **O(n)** nel tempo e usare **O(1)** memoria
aggiuntiva, con una sola scansione della lista. Il test grande (800.000
elementi) ha un limite di memoria stretto: non copiare né ordinare la lista.

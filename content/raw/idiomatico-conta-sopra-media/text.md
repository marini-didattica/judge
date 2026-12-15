---
id: 738191ad-a311-4d94-9874-6972b5f621af
title: Quanti superano la media?
subtitle: Conta gli elementi maggiori della media aritmetica
difficulty: 2
tags: [python-idiomatico, liste, numeri, funzioni]
time-limit: 2000
memory-limit: 128
mode: function
entry: conta_sopra_media
---

Implementa la funzione:

```python
def conta_sopra_media(numeri):
    ...
```

La funzione riceve una lista **non vuota** di numeri interi. Deve restituire
quanti elementi sono **strettamente maggiori** della media aritmetica di tutti
gli elementi della lista.

La media aritmetica è la somma degli elementi divisa per il numero di elementi.
Un elemento uguale alla media non viene contato.

## Esempi

```python
conta_sopra_media([2, 4, 6]) == 1
conta_sopra_media([1, 2, 3, 4]) == 2
conta_sopra_media([5]) == 0
conta_sopra_media([-3, -1, 1, 3]) == 2
```

Altri casi limite:

```python
conta_sopra_media([0, 0, 0]) == 0
conta_sopra_media([10, 0]) == 1
conta_sopra_media([1, 2, 3]) == 1
```

## Vincoli

- La lista contiene almeno un elemento.
- I valori sono numeri interi, anche negativi.
- Restituisci un intero; non stampare nulla.
- Non modificare la lista ricevuta.

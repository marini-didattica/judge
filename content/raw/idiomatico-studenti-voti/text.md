---
id: 94140927-099b-480a-929b-840558f4c92e
title: Studenti e voti
subtitle: Unisci due archivi e calcola le statistiche di ogni studente
difficulty: 3
tags: [python-idiomatico, liste, funzioni]
time-limit: 2000
memory-limit: 128
mode: function
entry: unisci_studenti_voti
---

Implementa la funzione:

```python
def unisci_studenti_voti(studenti, voti):
    ...
```

La funzione riceve due liste che descrivono la stessa classe.

`studenti` è una lista di coppie `[numero, nome]`. Ogni coppia rappresenta uno
studente: `numero` è un intero, `nome` è una stringa. I numeri sono **unici**,
ma la lista non è necessariamente ordinata. La lista può essere vuota.

`voti` è una lista piatta di coppie `[numero, voto]`. Ogni coppia rappresenta
un voto di uno studente: `numero` è il numero dello studente e `voto` è un
numero intero. Uno studente può comparire più volte, una volta per ogni voto.
Ogni numero presente in `voti` compare anche in `studenti`; non esistono voti
per studenti che non sono nella prima lista. Anche `voti` può essere vuota.

La funzione deve restituire una lista di righe, una per ogni studente,
**ordinata in modo crescente per numero**. Ogni riga è una lista di sei
elementi, nell'ordine:

1. il numero dello studente;
2. il nome dello studente;
3. la lista dei voti dello studente, **nello stesso ordine in cui compaiono
   in `voti`**;
4. la media aritmetica dei voti dello studente;
5. il voto minimo;
6. il voto massimo.

Se uno studente non ha voti, la lista dei voti è vuota e i campi della media,
del minimo e del massimo valgono `None`.

## Esempi

```python
studenti = [[3, "carla"], [1, "ada"], [2, "bruno"]]
voti = [[1, 8], [3, 7], [1, 9], [2, 6], [3, 10], [1, 6]]

unisci_studenti_voti(studenti, voti) == [
    [1, "ada", [8, 9, 6], 23 / 3, 6, 9],
    [2, "bruno", [6], 6.0, 6, 6],
    [3, "carla", [7, 10], 8.5, 7, 10],
]
```

Nell'esempio, Ada ha i voti `[8, 9, 6]` nell'ordine in cui compaiono in
`voti`, la media è `23 / 3`, il minimo è `6` e il massimo è `9`.

```python
studenti = [[2, "bruno"], [1, "ada"]]
voti = [[1, 7], [1, 9]]

unisci_studenti_voti(studenti, voti) == [
    [1, "ada", [7, 9], 8.0, 7, 9],
    [2, "bruno", [], None, None, None],
]
```

```python
unisci_studenti_voti([], []) == []
```

## Vincoli

- I numeri degli studenti sono unici.
- Ogni numero presente in `voti` compare anche in `studenti`.
- Le due liste possono essere vuote.
- I voti sono numeri interi.
- Restituisci una lista di righe; non stampare nulla.
- Non modificare le liste ricevute.

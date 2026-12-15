---
id: 35156afc-071c-4eb5-824e-1ceba61f9a5a
title: Voto sufficiente o insufficiente
subtitle: Leggi un voto e stampa se è sufficiente, insufficiente o fuori scala
difficulty: 1
tags: [input, output]
time-limit: 2000
memory-limit: 128
mode: stdin
---

Nel file `input.txt` c'è un solo numero intero `voto`.

## Cosa devi fare

Il tuo programma deve stampare esattamente una delle tre parole:

- `Sufficiente` se `voto` è compreso tra `6` e `10`, estremi inclusi;
- `Insufficiente` se `voto` è compreso tra `0` e `5`, estremi inclusi;
- `Errore` se `voto` è minore di `0` oppure maggiore di `10`.

## Esempi

Se `input.txt` contiene `7`, il programma deve stampare:

```text
Sufficiente
```

Con `4` deve stampare `Insufficiente`, mentre con `12` deve stampare `Errore`.

Altri casi limite:

| `input.txt` | stdout |
| --- | --- |
| `0` | `Insufficiente` |
| `6` | `Sufficiente` |
| `10` | `Sufficiente` |
| `-1` | `Errore` |

## Avvertenze

- Leggi il voto dal file `input.txt`; non usare `input()`.
- Stampa solo la parola richiesta: niente frasi, punteggiatura o righe vuote in più.
- Rispetta maiuscole e minuscole: `Sufficiente`, `Insufficiente`, `Errore`.
- Controlla prima il caso fuori scala, poi il resto: è il modo più semplice per
  non sbagliare l'ordine dei confronti.

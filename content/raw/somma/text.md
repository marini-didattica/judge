---
id: adc0c265-5ef1-43ee-bcf6-e1713fa7d678
title: Somma di due numeri
subtitle: "Il classico primo problema: leggi due interi da un file e stampa la somma"
difficulty: 1
tags: [input, output, file]
time-limit: 2000
memory-limit: 128
mode: stdin
---

Nel file `input.txt` ci sono due numeri interi separati da uno spazio (o da un
newline). Il tuo programma deve leggere il file e stampare la loro somma.

```text
input.txt          stdout
3 7          ->    10
```

![Schema: il programma legge input.txt e scrive la somma su stdout](assets/schema.svg)

## Cosa devi fare

1. Apri `input.txt` in lettura.
2. Leggi i due interi.
3. Stampa la somma con `print()`.

## Esempio

Se `input.txt` contiene:

```text
3 7
```

allora il programma deve stampare:

```text
10
```

## Attenzione

- Non usare `input()` per leggere i numeri: in questo problema l'input è nel
  file `input.txt`.
- Non stampare messaggi aggiuntivi come `La somma è 10`: il giudice confronta
  esattamente l'output.
- Gli spazi finali di ogni riga e le righe vuote finali vengono ignorati.

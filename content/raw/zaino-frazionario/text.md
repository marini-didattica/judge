---
id: 0246b5cd-6643-419e-9d10-d58358544e51
title: Lo zaino frazionario
subtitle: Massimizza il valore trasportato potendo prendere frazioni
difficulty: 3
tags: [greedy, ordinamento, liste]
time-limit: 2000
memory-limit: 128
mode: function
entry: valore_massimo
---

Un mercante deve riempire uno zaino che può trasportare al massimo `capacita`
kg. Ha `n` spezie: la spezia `i` pesa `pesi[i]` kg e vale `valori[i]` euro.

Il mercante può prendere una **frazione** di ogni spezia. Se prende una
frazione `f` (con `0 <= f <= 1`) della spezia `i`, trasporta `f * pesi[i]` kg e
ottiene `f * valori[i]` euro.

Implementa la funzione:

```python
def valore_massimo(pesi, valori, capacita):
    ...
```

Deve restituire il **valore massimo** che il mercante può trasportare.

`pesi[i]` e `capacita` sono interi positivi; `valori[i]` è un intero positivo.
La capacità può essere zero. Il risultato può essere un numero con la virgola.

## Vincoli

- `0 <= len(pesi) <= 5000`
- `len(valori) == len(pesi)`
- `0 <= capacita <= 10^9`
- `1 <= pesi[i], valori[i] <= 10^6`

## Esempi

```python
valore_massimo([10, 20, 30], [60, 100, 120], 50) == 240.0
valore_massimo([5], [10], 2) == 4.0
valore_massimo([1, 2], [1, 2], 0) == 0.0
valore_massimo([2, 3], [3, 5], 3) == 5.0
```

Nel primo esempio conviene prendere tutta la prima spezia (10 kg, 60 euro),
tutta la seconda (20 kg, 100 euro) e 20 kg della terza (80 euro): il totale è
240 euro.

## Avvertenze

- Non ordinare per valore assoluto: quello che conta è il valore per ogni kg,
  cioè `valori[i] / pesi[i]`.
- Puoi usare `sorted()` o `.sort()`.
- L'ultima spezia può essere presa solo in parte.
- Restituisci un numero (anche `0.0`); non stampare nulla.
- Il correttore accetta una piccola tolleranza sui numeri con la virgola.

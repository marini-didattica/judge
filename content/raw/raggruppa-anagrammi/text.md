---
id: a70c18b9-f412-4cdf-bdbc-a606dbc3ed4c
title: Raggruppa gli anagrammi
subtitle: Raggruppa una lista di parole in gruppi di anagrammi, senza dizionari né insiemi
difficulty: 3
tags: [stringhe, liste, funzioni]
time-limit: 2000
memory-limit: 128
mode: function
entry: raggruppa_anagrammi
---

Implementa la funzione:

```python
def raggruppa_anagrammi(parole):
    ...
```

La funzione riceve una lista di parole (stringhe di sole lettere minuscole) e deve
restituire una lista di **gruppi**: ogni gruppo è una lista che contiene tutte le
parole che sono anagrammi tra loro.

L'ordine è importante:

- i gruppi compaiono nell'ordine della **prima parola** del gruppo nella lista di
  input;
- dentro ogni gruppo le parole restano nell'ordine in cui compaiono nell'input.

Parole identiche sono anagrammi tra loro e finiscono nello stesso gruppo. La
lista di input può essere vuota.

## Esempi

```python
raggruppa_anagrammi(["roma", "amor", "casa", "saca", "ramo", "pino"])
# [["roma", "amor", "ramo"], ["casa", "saca"], ["pino"]]

raggruppa_anagrammi(["a", "b", "a"])
# [["a", "a"], ["b"]]

raggruppa_anagrammi([])
# []
```

Altri casi limite:

```python
raggruppa_anagrammi(["abc"])
# [["abc"]]

raggruppa_anagrammi(["ab", "ba", "abc", "cba"])
# [["ab", "ba"], ["abc", "cba"]]
```

## Avvertenze

- Non usare `dict`, `set`, `sorted()` né `.count()`: risolvi con liste parallele
  o con una lista di gruppi.
- Conviene scrivere una funzione di supporto `sono_anagrammi(a, b)` e usarla per
  confrontare ogni parola con il **primo elemento** di ogni gruppo già creato.
- Se la parola è anagramma del primo elemento di un gruppo, aggiungila a quel
  gruppo; altrimenti crea un nuovo gruppo con quella parola.
- La funzione deve restituire la lista di gruppi; non stampare nulla.

---
id: c17add8a-1c38-49f0-8fe7-40230fabcf2f
title: La gita in barca
subtitle: Porta tutti al lago con il minor numero di barche
difficulty: 2
tags: [greedy, liste, ordinamento]
time-limit: 2000
memory-limit: 128
mode: function
entry: barche
---

La classe va in gita al lago. Ci sono `n` studenti e ognuno ha un peso. Le
barche sono tutte uguali: ognuna può trasportare **al massimo due studenti** e
il peso totale a bordo non può superare `capacita`.

Implementa la funzione:

```python
def barche(pesi, capacita):
    ...
```

La funzione riceve:

- `pesi`: una lista con il peso di ogni studente;
- `capacita`: il peso massimo che una barca può trasportare.

Deve restituire il **numero minimo di barche** necessarie per portare tutti
gli studenti sull'altra sponda. Ogni studente deve salire su una sola barca.
La lista `pesi` può essere vuota.

Ogni peso è al massimo `capacita`, quindi una barca può sempre trasportare
almeno uno studente.

## Vincoli

- `0 <= len(pesi) <= 5000`
- `1 <= capacita <= 10^9`
- `1 <= pesi[i] <= capacita`

## Esempi

```python
barche([1, 2, 3, 4, 5], 6) == 3
barche([1, 1, 1, 1], 2) == 2
barche([3, 3, 3], 5) == 3
barche([1, 2, 2, 3], 4) == 2
barche([], 10) == 0
```

Nel primo esempio una soluzione con 3 barche è `(1, 5)`, `(2, 4)`, `(3)`.

## Avvertenze

- Puoi usare `sorted()` o `.sort()`. Non modificare la lista ricevuta.
- Dopo aver ordinato i pesi, usa due indici: uno per lo studente più leggero e
  uno per il più pesante.
- Se il più pesante e il più leggero stanno insieme, mettili nella stessa
  barca; altrimenti il più pesante deve viaggiare da solo.
- La funzione deve restituire un intero; non stampare nulla.

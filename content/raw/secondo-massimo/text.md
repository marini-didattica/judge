---
id: bcee88c7-858c-4c2f-bca4-00335c3466ea
title: Secondo massimo
subtitle: Trova il secondo valore più grande, senza ordinare la lista
difficulty: 2
tags: [liste, cicli, funzioni]
time-limit: 2000
memory-limit: 16
mode: function
entry: secondo_massimo
---
Implementa la funzione:

```python
def secondo_massimo(numeri):
    ...
```

La funzione riceve una lista di interi che contiene **almeno due valori
distinti** e deve restituire il secondo valore più grande tra i valori
distinti (cioè il massimo escluso). I duplicati vanno ignorati.

Non ordinare la lista: basta una sola scansione.

### Esempio

```python
secondo_massimo([5, 1, 3, 3]) == 3
secondo_massimo([10, 10, 9]) == 9
```

## Complessità

La soluzione deve essere **O(n)** nel tempo e usare **O(1)** memoria
aggiuntiva, senza ordinare la lista. Il test grande (800.000 elementi) ha un
limite di memoria stretto: creare una copia ordinata della lista fa fallire il
test e l'uso di `sorted()`/`.sort()` viene rifiutato dal correttore.

---
id: c06960f4-4314-43c3-bf3c-75d50ddb9a87
title: Scalini
subtitle: Conta in quanti modi diversi puoi salire una scala di n gradini con passi da 1, 2 o 3
difficulty: 4
tags: [algoritmi, programmazione-dinamica, liste, funzioni]
time-limit: 2000
memory-limit: 16
mode: function
entry: scalini
---
Implementa la funzione:

```python
def scalini(n):
    ...
```

Devi salire una scala di `n` gradini. A ogni passo puoi salire **1, 2 oppure 3
gradini**. La funzione deve restituire il numero totale di modi distinti per
arrivare in cima.

Per convenzione:
- `scalini(0) == 1` (c'è un solo modo: non fare alcun passo);
- `scalini(1) == 1`;
- `scalini(2) == 2`;
- `scalini(3) == 4`.

**Vincolo:** la soluzione deve essere **iterativa** (nessuna funzione
ricorsiva), in **O(n)** tempo e **O(1)** spazio aggiuntivo. Usa solo tre
variabili per gli ultimi tre valori: non creare una lista di `n + 1` valori.
Il test grande (`n = 30000`) ha un limite di memoria stretto e fallisce se
allochi la tabella di programmazione dinamica.

### Esempio

```python
scalini(4) == 7
scalini(5) == 13
```

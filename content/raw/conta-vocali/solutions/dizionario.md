---
title: Conteggio con un dizionario
---

L'idea è partire da un dizionario con tutte le vocali a zero e incrementare
la voce giusta per ogni carattere:

```python
def conta_vocali(testo):
    conteggi = {"a": 0, "e": 0, "i": 0, "o": 0, "u": 0}
    for carattere in testo.lower():
        if carattere in conteggi:
            conteggi[carattere] += 1
    return conteggi
```

- `testo.lower()` rende uguali maiuscole e minuscole.
- `carattere in conteggi` controlla se il carattere è una delle chiavi.
- `conteggi[carattere] += 1` aggiorna il valore associato alla chiave.

In alternativa si può usare `collections.Counter` e tenere solo le vocali.

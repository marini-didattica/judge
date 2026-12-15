---
id: b8960aed-17e7-408b-96b8-aa914e1e353b
title: Conta le vocali
subtitle: Restituisci quante volte compare ogni vocale in una stringa
difficulty: 2
tags: [stringhe, dizionari, funzioni]
time-limit: 2000
memory-limit: 128
mode: function
entry: conta_vocali
---

Implementa la funzione:

```python
def conta_vocali(testo):
    ...
```

La funzione riceve una stringa e deve restituire un **dizionario** con il
numero di occorrenze di ogni vocale. Le chiavi sono `"a"`, `"e"`, `"i"`, `"o"`,
`"u"`; le vocali maiuscole contano come minuscole. Le vocali assenti possono
avere valore `0` oppure non comparire nel dizionario: il correttore di questo
problema ignora gli zeri.

## Esempi

```python
conta_vocali("ciao")
# {"a": 1, "e": 0, "i": 1, "o": 1, "u": 0}

conta_vocali("Pianeta Terra")
# {"a": 3, "e": 2, "i": 1, "o": 0, "u": 0}

conta_vocali("xyz")
# {"a": 0, "e": 0, "i": 0, "o": 0, "u": 0}
```

## Attenzione

- Restituisci il dizionario con `return`; non stampare nulla.
- Esamina il testo carattere per carattere oppure usa il metodo `lower()`.
- Questo problema usa un **correttore personalizzato** (`grader.py`), perché
  accetta sia il dizionario completo sia quello con le sole vocali presenti.
  Il tuo codice non deve preoccuparsene: basta che i conteggi siano giusti.

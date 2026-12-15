---
id: 729350ae-ebb4-48c0-8d3a-b172bd147988
title: Due stringhe sono anagrammi?
subtitle: Confronta le frequenze dei caratteri di due parole
difficulty: 2
tags: [stringhe, funzioni]
time-limit: 2000
memory-limit: 128
mode: function
entry: sono_anagrammi
---

Implementa la funzione:

```python
def sono_anagrammi(a, b):
    ...
```

La funzione riceve due stringhe composte solo da lettere minuscole e deve
restituire `True` se sono anagrammi, `False` altrimenti. Due stringhe sono
anagrammi quando contengono gli **stessi caratteri** con le **stesse quantità**,
in un ordine qualsiasi.

Le stringhe possono essere vuote. In quel caso sono anagrammi solo se lo sono
entrambe.

## Esempi

```python
sono_anagrammi("roma", "amor") == True
sono_anagrammi("ciao", "cane") == False
sono_anagrammi("anna", "naan") == True
```

Altri casi limite:

```python
sono_anagrammi("", "") == True
sono_anagrammi("a", "") == False
sono_anagrammi("aab", "abb") == False
```

## Avvertenze

- Restituisci un booleano; non stampare nulla.
- Non usare `sorted()`, `.count()` o `Counter`: conta le occorrenze con cicli
  annidati, come nella lezione.
- Non usare `dict` né `set`.
- Controlla subito la lunghezza: se è diversa, le stringhe non possono essere
  anagrammi.
- Attenzione ai caratteri ripetuti: `"aab"` e `"abb"` hanno le stesse lettere
  ma quantità diverse, quindi **non** sono anagrammi.

---
id: 8a400437-d53e-4d6d-aece-36b8de4ded31
title: Parola più lunga e lunghezza
subtitle: Trova la parola più lunga in una lista e restituiscine anche la lunghezza
difficulty: 2
tags: [stringhe, liste, funzioni]
time-limit: 2000
memory-limit: 128
mode: function
entry: parola_piu_lunga
---
Implementa la funzione:

```python
def parola_piu_lunga(parole):
    ...
```

La funzione riceve una lista **non vuota** di stringhe e deve restituire la
tupla `(parola, lunghezza)` della stringa più lunga. In caso di parità di
lunghezza restituisci la prima che compare nella lista.

### Esempio

```python
parola_piu_lunga(["ciao", "programmazione", "test"]) == ("programmazione", 14)
parola_piu_lunga(["uno", "due", "tre"]) == ("uno", 3)
```

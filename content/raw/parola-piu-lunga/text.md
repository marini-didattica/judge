---
id: 5adde073-8409-4623-b95f-cc7998d1bb15
title: La parola più lunga
subtitle: Trova la stringa più lunga in una lista di parole
difficulty: 2
tags: [stringhe, liste, funzioni]
time-limit: 2000
memory-limit: 16
mode: function
entry: parola_piu_lunga
---
Implementa la funzione:

```python
def parola_piu_lunga(parole):
    ...
```

La funzione riceve una lista **non vuota** di stringhe e deve restituire la
stringa più lunga. In caso di parità di lunghezza restituisci la prima che
compare nella lista.

### Esempio

```python
parola_piu_lunga(["ciao", "programmazione", "test"]) == "programmazione"
parola_piu_lunga(["uno", "due", "tre"]) == "uno"
```

## Complessità

La soluzione deve essere **O(n)** nel tempo e usare **O(1)** memoria
aggiuntiva. Il test grande (2.500.000 parole) ha un limite di memoria stretto:
ordinare o copiare la lista fa fallire il test.

---
title: Parola più lunga con la sua lunghezza
---

Si memorizzano la parola più lunga e la sua lunghezza; il confronto stretto mantiene la prima parola in caso di pareggio.

```python
def parola_piu_lunga(parole):
    piu_lunga = parole[0]
    lunghezza_massima = len(piu_lunga)

    for parola in parole:
        lunghezza = len(parola)
        if lunghezza > lunghezza_massima:
            lunghezza_massima = lunghezza
            piu_lunga = parola

    return (piu_lunga, lunghezza_massima)
```

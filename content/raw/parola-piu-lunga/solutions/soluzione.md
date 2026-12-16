---
title: Prima parola più lunga
---

Si tiene la prima parola come riferimento e si aggiorna solo quando si trova una parola strettamente più lunga, così nei pareggi resta la prima.

```python
def parola_piu_lunga(parole):
    piu_lunga = parole[0]
    lunghezza_massima = len(piu_lunga)

    for parola in parole:
        lunghezza = len(parola)
        if lunghezza > lunghezza_massima:
            lunghezza_massima = lunghezza
            piu_lunga = parola

    return piu_lunga
```

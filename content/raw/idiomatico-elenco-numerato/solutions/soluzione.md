---
title: Ordinamento e numerazione
---

Prima si ottiene una versione ordinata dei nomi, poi si costruisce una riga per
ogni nome con il numero d'ordine che parte da `1`.

```python
def elenco_numerato(nomi):
    risultato = []

    for posizione, nome in enumerate(sorted(nomi), start=1):
        risultato.append(f"{posizione} {nome}")

    return risultato
```

`sorted(nomi)` restituisce una nuova lista e lascia intatta quella ricevuta.
`start=1` fa partire la numerazione da `1` invece che da `0`.
